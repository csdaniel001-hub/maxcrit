// check.js: the measurable rules from CLAUDE.md. Run after a build: npx @11ty/eleventy && node lib/check.js
// Exits with code 1 on any error, so nothing broken gets pushed.
import fs from "node:fs";
import path from "node:path";
import * as yaml from "js-yaml";
import sharp from "sharp";
import { spawnSync } from "node:child_process";

const errors = [];
const warn = [];
const load = (f) => yaml.load(fs.readFileSync(f, "utf8"));
const genres = new Set(load("src/_data/genreNav.yml").map((g) => g.slug));
const platforms = new Set(load("src/_data/platformNav.yml").map((p) => p.slug));
const hubTypes = new Set(load("src/_data/hubTypes.yml").map((h) => h.slug));
const games = load("src/_data/games.yml");
const topics = new Set(load("src/_data/topicNav.yml").map((t) => t.slug));

// Stock phrases that make copy read as generated filler (see CLAUDE.md, "Writing")
const SLOP = ["in the ever-evolving", "ever-changing world", "it's worth noting", "it is worth noting", "it's important to note", "delve into", "dive into", "game-changer", "game changer", "takes it to the next level", "next level", "elevate your", "unleash", "embark on", "a testament to", "whether you're a seasoned", "seasoned veteran or", "something for everyone", "only time will tell", "stay tuned", "without further ado", "in conclusion", "all in all", "buckle up", "look no further", "breathtaking", "jaw-dropping", "immersive experience", "unforgettable experience", "rich tapestry", "boasts", "a must-play", "fans will be thrilled", "exciting times",
  "if you only read", "the part worth", "worth flagging", "worth watching", "changes the math", "the key point", "middle ground", "here's why", "the bottom line", "in short,", "let's ", "whether you're", "it's not just", "not just about", "more than just", "at the end of the day", "the real story", "here's the thing", "make no mistake", "needless to say", "in a nutshell", "the good news is", "the bad news is"];
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };

for (const dir of ["src/content/news", "src/content/hub"]) {
  const defaults = JSON.parse(fs.readFileSync(path.join(dir, path.basename(dir) + ".11tydata.json"), "utf8"));
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".md"))) {
    const src = fs.readFileSync(path.join(dir, f), "utf8");
    const [, head, ...rest] = src.split(/^---$/m);
    const fm = { ...defaults, ...yaml.load(head) };
    const body = rest.join("---");
    const isHub = dir.endsWith("hub");
    const e = (m) => errors.push(`${dir.split("/").pop()}/${f}: ${m}`);

    // Front matter
    if (!fm.title) e("missing title");
    if (fm.title && fm.title.length > 70 && new Date(fm.published_at || 0) >= new Date("2026-12-30")) e(`title must be 70 characters or fewer (now ${fm.title.length}): one thought, the rest goes in the summary`);
    if (!fm.seo_title || fm.seo_title.length < 30 || fm.seo_title.length > 60) e(`seo_title must be 30–60 characters (now ${(fm.seo_title || "").length})`);
    if (!fm.summary || fm.summary.length < 120 || fm.summary.length > 160) e(`summary must be 120–160 characters (now ${(fm.summary || "").length})`);
    if (!fm.keyword) e("missing keyword");
    if (!fm.published_at || isNaN(new Date(fm.published_at))) e("missing or invalid published_at");
    if (new Date(fm.published_at) > new Date(Date.now() + 36e5)) e("published_at is in the future");
    if (!["confirmed", "reported"].includes(fm.status)) e("status must be confirmed or reported");
    if (fm.status === "reported" && !/reported|rumou?r|leak/i.test(fm.title)) e("reported story: the headline must say it is unconfirmed");
    // roundup: true (store awards, multi-game lists) may leave genres empty; any genre given must still be valid
    if ((!fm.roundup && !(fm.genres || []).length) || (fm.genres || []).some((g) => !genres.has(g))) e(`genres must be from genreNav.yml (got ${JSON.stringify(fm.genres)})`);
    if (!(fm.platforms || []).length || fm.platforms.some((p) => !platforms.has(p))) e(`platforms must be from platformNav.yml (got ${JSON.stringify(fm.platforms)})`);
    for (const t of fm.topics || []) if (!topics.has(t)) e(`unknown topic "${t}": must be in topicNav.yml`);
    if ((fm.tldr || []).some((x) => String(x).includes("**"))) e("tldr uses **markdown bold**, which is not rendered there: use <b>...</b>");
    for (const t of fm.titles || []) if (!games[t]) e(`unknown game "${t}": add it to games.yml first`);
    if (isHub && !hubTypes.has(fm.hub_type)) e(`hub_type must be from hubTypes.yml (got ${fm.hub_type})`);

        // "We don't know" lines: warning only since 2026-11-26 (decision-relevant qualifications are allowed)
    { const UNK = /\b(?:notes?|release|announcement|post|press release|patch notes)\b[^.]{0,40}\b(?:don't|doesn't|do not|does not)\s+(?:give|say|list|name|include|mention|explain|break down|put)|\bhas(?:n't| not) (?:said|announced|given|listed|confirmed)|\bno word on\b|\bnot (?:yet )?(?:dated|announced) in\b/i;
      const m = body.match(UNK); if (m) warn.push(`${dir.split("/").pop()}/${f}: possible "we don't know" line: "${m[0]}". Keep it only if it changes a player's decision, eligibility or availability (2026-11-26 principle)`); }

// Stale claims (2026-12-14): warnings only. Hub pages are read as current, so flag (1) instructions or tldr lines
    // whose deadline has passed, (2) in-body "Last checked" lines that duplicate the header, (3) codes counts that
    // disagree with the active-codes table. Lines under an "Earlier", "Past", "Expired" or "Ended" heading are history.
    if (isHub) {
      const MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
      const base = new Date(fm.updated_at || fm.published_at);
      const dateOf = (mon, day, yr) => { const m = MON[mon.slice(0, 3).toLowerCase()]; let y = yr ? +yr : base.getUTCFullYear(); let d = new Date(Date.UTC(y, m, +day)); if (!yr && d < base - 180 * 864e5) d = new Date(Date.UTC(y + 1, m, +day)); return d; };
      const DL = /\b(?:before|by|until|till|runs? (?:to|until)|ends?|expires?|claimable until)\s+(?:\w+day,?\s+)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:,?\s+(20\d\d))?/gi;
      const IMP = /^(?:[-*|]\s*)?(?:claim|redeem|use|finish|complete|log in|collect|spend|buy|grab|get|push|enter|join)\b/i;
      const stale = [];
      let history = false;
      for (const line of body.split("\n")) {
        if (/^#{2,4}\s/.test(line)) history = /earlier|past|expired|ended|history|previous/i.test(line);
        if (history || /expired|ended|has passed|is over/i.test(line)) continue;
        const sentences = line.split(/(?<=[.!?])\s+/).filter((x) => IMP.test(x.replace(/^\|\s*/, "")));
        for (const x of sentences) for (const m of x.matchAll(DL)) if (dateOf(m[1], m[2], m[3]) < Date.now() - 864e5) stale.push(x.trim().slice(0, 90));
      }
      for (const t of fm.tldr || []) for (const m of String(t).matchAll(DL)) if (!/^by\b/i.test(m[0])) if (!/expired|ended/i.test(t) && dateOf(m[1], m[2], m[3]) < Date.now() - 864e5) stale.push("tldr: " + String(t).slice(0, 80));
      for (const x of [...new Set(stale)].slice(0, 3)) warn.push(`hub/${f}: past deadline still reads as current: "${x}". Move it to a past/expired section or drop it`);
      if (/^\s*\*{0,2}_?Last (?:checked|updated|verified):/im.test(body)) warn.push(`hub/${f}: in-body "Last checked" line duplicates the page header (updated_at); remove it`);
      if (fm.hub_type === "codes") {
        const said = (fm.tldr || []).map((t) => String(t).match(/\b(\d+) (?:active |working |live )?codes?\b/i)).find(Boolean);
        const sec = body.split(/^#{2,3}\s/m).find((x) => /^[^\n]*(?:active|working|valid|live|current)/i.test(x));
        const rows = sec ? sec.split("\n").filter((l) => /^\|/.test(l) && !/^\|\s*-/.test(l)).length - 1 : -1;
        if (said && rows > 0 && +said[1] !== rows) warn.push(`hub/${f}: tldr says ${said[1]} codes but the active-codes table has ${rows} rows`);
      }
    }

// Reader value (Daniel, 2026-12-03): things that are true but useless to a player. Errors for pieces published from
    // 2026-12-03 on, warnings for older ones. Codes pages keep their redemption links and are exempt from the link rule.
    { const rv = [];
      const lines = body.split("\n");
      const storeList = lines.filter((l) => /^\s*[-*]\s*\[(?:Google Play|App Store|Official (?:website|site)|Steam|ONE store)\]\(/i.test(l)).length;
      if (storeList >= 2 && !(isHub && fm.hub_type === "codes")) rv.push("store/official-site link list in the body: the Get the game box already carries these links");
      if (/privacy (?:policy|notice)|data practices|tracking prompt|\bSDK\b|advertising identifier/i.test(body) && !/privacy|data|tracking/i.test(fm.title + " " + (fm.keyword || ""))) rv.push("privacy or data-practice detail: cut it unless the story is about privacy");
      if (/^\s*\*\s*(?:Editorial note|Disclosure|Note)\b|contacted MaxCrit|rather than hands-on|not hands-on|based on (?:developer materials|official (?:game )?information) rather than/im.test(body)) rv.push("editorial note or not-hands-on disclaimer: a plain pitch is not mentioned and a piece that claims no play needs no disclaimer (standard 1.6)");
      const strict = new Date(fm.published_at) >= new Date("2026-12-03T00:00:00Z");
      for (const m of rv) (strict ? e : (x) => warn.push(`${dir.split("/").pop()}/${f}: ${x}`))(m); }

// Sources: at least one primary, official source
    // Every source needs a visible title and a URL (Daniel, 2026-12-04: packages using `label:` rendered empty source lists)
    for (const x of (fm.sources || [])) { if (!x || !x.title || !String(x.title).trim()) e(`source without a title (use title:, not label:): ${(x && x.url) || "?"}`); if (!x || !/^https?:\/\//.test(x.url || "")) e(`source without a URL: ${(x && x.title) || "?"}`); }
    const prim = (fm.sources || []).filter((s) => s.primary && /^https?:\/\//.test(s.url));
    // Redeem-code pages (Daniel, 2026-11-24): codes come from public code trackers, so no official primary source is required,
    // but the page must list its sources and carry the "codes may not work" note.
    if ((fm.sources || []).some((x) => /gamespress\.com/i.test((x && x.url) || ""))) e("GamesPress source link: readers hit a login wall; link the publisher's own copy or an open press-wire copy (Daniel, 2026-11-30)");
    const isCodes = isHub && fm.hub_type === "codes";
    if (isCodes) { if (!(fm.sources || []).length) e("codes page needs its sources"); if (!/may (already )?(be|have been) deactivated|may not work/i.test(body)) e("codes page needs the note that some codes may not work"); }
    else if (!prim.length) e("no primary source");
    // Codes pages may cite public code trackers as primary (CLAUDE.md, redeem-code rules).
    const BANNED = ["pocketgamer.com", "gamingonphone.com", "dotesports.com", "gematsu.com", "siliconera.com", "ign.com", "gamerant.com", "screenrant.com", "thegamer.com", "game8.co", "fandom.com", "wikipedia.org", "reddit.com", "bluestacks.com", "pockettactics.com", "insider-gaming.com", "polygon.com", "kotaku.com"];
    // a product's own support site (support.bluestacks.com) is an official source for guides about that product
    for (const s of prim) if (fm.hub_type !== "codes" && !hostOf(s.url).startsWith("support.") && BANNED.some((b) => hostOf(s.url).endsWith(b))) e(`primary source is a news site or wiki, not an official source: ${hostOf(s.url)}`);

    // Image: real, credited, big enough
    if (!fm.image) e("no image: this article will not be published");
    else {
      if (!fm.image_credit || !fm.image_source || !fm.image_alt) e("image needs image_credit, image_source and image_alt");
      const file = path.join("src", fm.image);
      if (!fs.existsSync(file)) e(`image file missing: ${file}`);
      else { const m = await sharp(file).metadata(); if (m.width < 1000) e(`image is ${m.width}px wide (minimum 1000)`); }
      // Editorial standard: Tier 3 pages (builds, or tier: 3) need a review date and a verification record
      const slug = f.replace(/\.md$/, "");
      const tier3 = fm.tier === 3 || (isHub && fm.hub_type === "builds");
      if (tier3 && !fm.review_by) e("tier 3 page needs review_by (date or event-based review)");
      if (tier3 && !fs.existsSync(`verification/${slug}.md`)) e(`tier 3 page needs a verification record: verification/${slug}.md`);
      if (fm.review_by && new Date(fm.review_by) < new Date()) warn.push(`${f}: review due since ${new Date(fm.review_by).toISOString().slice(0, 10)}`);
      // Reminder (Daniel, 2026-12-30): pictures inside articles had quietly stopped. Look in the article's own sources first.
      if (String(fm.published_at || "") && new Date(fm.published_at) >= new Date("2026-12-30T15:00:00Z") && fm.figures === undefined && fm.hub_type !== "codes" && !fm.no_figures && String(body || "").split(/\s+/).length > 300) warn.push(`${f}: no in-article picture; add an official one from the sources, or set no_figures: "reason"`);
      // In-article figures: official, credited, sourced, approved by a human, at most 3, each used once in the body
      if (fm.figures !== undefined) {
        const figs = Array.isArray(fm.figures) ? fm.figures : [];
        if (!Array.isArray(fm.figures)) errors.push(`${f}: figures must be a list`);
        if (figs.length > 3) errors.push(`${f}: ${figs.length} figures; the limit is 3 per article`);
        const used = [...String(body || "").matchAll(/\{%\s*figure\s+(\d+)\s*%\}/g)].map((m) => Number(m[1]));
        figs.forEach((g, i) => {
          const tag = `${f}: figures[${i}]`;
          for (const k of ["src", "url", "source", "credit", "alt", "status"]) if (!g || !g[k]) errors.push(`${tag} is missing ${k}`);
          if (g && g.src && !fs.existsSync(path.join("src", g.src))) errors.push(`${tag}: file not found (src${g.src})`);
          if (g && g.src && g.src === fm.image) errors.push(`${tag} repeats the cover image`);
          if (g && g.source && !(fm.sources || []).some((s) => s.url === g.source)) errors.push(`${tag}: source page is not one of the article's sources`);
          if (g && g.status === "candidate") warn.push(`${tag} is an unreviewed candidate (status: candidate)`);
          else if (g && !["approved", "candidate"].includes(g.status)) errors.push(`${tag}: status must be candidate or approved`);
          if (!used.includes(i + 1)) errors.push(`${tag} is never placed in the body ({% figure ${i + 1} %})`);
        });
        for (const u of used) if (!figs[u - 1]) errors.push(`${f}: {% figure ${u} %} has no figures[${u - 1}]`);
      }
      // Tap-to-play video (Daniel, 2026-12-31): one per article, official channel, our own still, never before the answer
      const vids = [...String(body || "").matchAll(/\{%\s*video\s*%\}/g)];
      if (fm.video || vids.length) {
        const v = fm.video || {}, tag = `${f}: video`;
        for (const k of ["id", "title", "channel", "length", "src", "alt", "status"]) if (!v[k]) errors.push(`${tag} is missing ${k}`);
        if (v.id && !/^[A-Za-z0-9_-]{11}$/.test(v.id)) errors.push(`${tag}: id must be the 11 characters after watch?v=`);
        if (v.src && !fs.existsSync(path.join("src", v.src))) errors.push(`${tag}: still picture not found (src${v.src})`);
        if (v.src && v.src === fm.image) errors.push(`${tag}: the still repeats the cover image`);
        if (v.id && !(fm.sources || []).some((s) => String(s.url).includes(v.id))) errors.push(`${tag}: the YouTube page is not one of the article's sources`);
        if (vids.length !== 1) errors.push(`${tag} must be placed exactly once in the body ({% video %})`);
        else if (String(body).slice(0, vids[0].index).trim().split(/\n\s*\n/).length < 2) errors.push(`${tag} comes too early: the answer goes first`);
        if (v.status === "candidate") warn.push(`${tag} is an unreviewed candidate (status: candidate)`);
        else if (v.status && v.status !== "approved") errors.push(`${tag}: status must be candidate or approved`);
      }
      if (fm.image_status === "candidate") warn.push(`${f}: image is an unreviewed candidate (image_status: candidate)`);
    }

    // Body
    const text = body.replace(/\{%[\s\S]*?%\}|\{\{[\s\S]*?\}\}/g, " ").replace(/<[^>]+>/g, " ");
    // tables don't count as words, except on patch trackers, where the change tables are the content
    const prose = (isHub && ["patch-trackers", "events", "banners"].includes(fm.hub_type)) ? text : text.split("\n").filter((l) => !/^\s*\|/.test(l)).join("\n");
    const words = prose.replace(/[#*_>`|-]/g, " ").split(/\s+/).filter(Boolean).length;
    const h2 = (body.match(/^## /gm) || []).length;
    const short = fm.type === "short";
    // Editorial Standard 2026-11-30: no word floor for news (substance decides); hub length is guidance (warning)
    if (isHub) { const min = ["patch-trackers", "events", "banners"].includes(fm.hub_type) ? 200 : 250; if (words < min) warn.push(`${dir.split("/").pop()}/${f}: ${words} words of prose (guidance: around ${min}+ for this hub type)`); }
    // Build completeness spec (docs/build-page-spec.md, 2026-11-25): warn on existing builds, fail new ones
    if (isHub && fm.hub_type === "builds") {
      const heads = (body.match(/^###? .*$/gm) || []).join("\n").toLowerCase();
      const need = { "kit overview": /how .* (plays|works|deals|fights|supports|heals|turns|changes)|kit|playstyle|what .* (does|adds|needs)/, stats: /stat|energy regen|mastery|proficiency|hp investment|crit|speed tuning|spd/, weapons: /weapon|light cone|w-engine|rectifier|bow|claymore|catalyst|sword|polearm/, sets: /artifact|relic|echo|drive disc|disc 5|ornament|gear/, teams: /team/, rotation: /rotation|how to play|gameplay|turn order/, "skill priority": /talent|trace|forte|skill|upgrade/, duplicates: /constellation|eidolon|sequence|resonance chain|mindscape|duplicate|potential/, materials: /material|ascension|farm/ };
      const omit = (fm.spec_omit || []).map((x) => String(x).toLowerCase());
      const miss = Object.entries(need).filter(([k, rx]) => !rx.test(heads) && !omit.includes(k)).map(([k]) => k);
      // Hard failure only for builds written to the spec (new, or marked build_spec: 1 when expanded), so routine edits to old builds never block a deploy
      const isNew = new Date(fm.published_at) > new Date("2026-11-25T16:00:00Z") || fm.build_spec === 1;
      const msgs = [];
      if (miss.length) msgs.push(`build missing spec sections: ${miss.join(", ")}`);
      if (words < 700) msgs.push(`build has ${words} words of prose (spec target 900+, floor 700)`);
      for (const m of msgs) (isNew ? e : (x) => warn.push(`${dir.split("/").pop()}/${f}: ${x}`))(m);
    }
    const feature = fm.type === "feature"; // indie spotlights and other long-form features (Daniel, 2026-11-30)
    if (!isHub && !short && words > (feature ? 2500 : 1100)) warn.push(`${dir.split("/").pop()}/${f}: ${words} words (guidance: around ${feature ? 2500 : 1100} at most for ${feature ? "a feature" : "news"})`);
    // News under 500 words: TL;DR and subheads optional (Daniel, 2026-11-25); the opening two sentences carry the key facts instead
    const brief = short || (!isHub && words < 500);
    if (!brief && h2 < 2) e(`needs at least 2 H2 subheadings (has ${h2})`);
    const tldrOptional = brief || feature || (isHub && !["builds", "guides"].includes(fm.hub_type)); // Standard: TL;DR optional for features; required for builds and guides
    if (!tldrOptional && (!fm.tldr || fm.tldr.length < 2 || fm.tldr.length > 5)) e("tldr needs 2–5 points");
    if (tldrOptional && fm.tldr && (fm.tldr.length < 2 || fm.tldr.length > 5)) e("tldr needs 2–5 points when used");
    if (fm.faq && fm.faq.length === 1) e("faq with a single question: drop it or add real ones");
    const all = (fm.title + " " + fm.summary + " " + (fm.tldr || []).join(" ") + " " + body);
    if (all.includes("—")) e("em dash found: rewrite the sentence (house style: no em dashes)");
    const low = all.toLowerCase();
    // allow_phrases: official names that contain a listed phrase (e.g. the event "LEGO Unleashed")
    for (const ph of SLOP) if (low.includes(ph) && !(fm.allow_phrases || []).includes(ph)) e(`stock phrase: "${ph}"`);
    // Bold: only for list-item labels ("- **Label**: ...") and at most one per TL;DR bullet.
    for (const line of body.split("\n")) {
      if (/^\s*\|/.test(line)) continue;
      const label = line.match(/^- \*\*[^*]+\*\*/);
      const rest = label ? line.slice(label[0].length) : line;
      if (/\*\*[^*]+\*\*|<b>|<strong>/.test(rest)) { e(`bold inside running text (bold is only for list labels): "${rest.trim().slice(0, 60)}"`); break; }
    }
    for (const t of fm.tldr || []) if (typeof t !== 'string') e(`TL;DR bullet is not plain text (a ": " inside it needs quotes): ${JSON.stringify(t).slice(0, 60)}`); else if ((t.match(/<b>/g) || []).length > 1) e(`more than one bold phrase in a TL;DR bullet: "${t.slice(0, 50)}"`);
    if (/\bnot (just|only|merely) [^.]{1,60}, but\b/i.test(body)) e('"not just X, but Y" construction');
    // a colon inside an official game name ("Honkai: Star Rail", "Reverse: 1999") is not a colon-built subhead
    const colonNames = Object.values(games).map((g) => g.name).filter((n) => n && n.includes(":"));
    const colonHeads = (body.match(/^## .*$/gm) || []).filter((h) => colonNames.reduce((x, n) => x.split(n).join(""), h).includes(":"));
    if (colonHeads.length > 1) e("more than one subheading built around a colon");
    { const EXC = /\bwe ha(?:ve|ven't|ve not) (?:not )?(?:yet )?(?:redeemed|tested|played|used|registered|verified|checked|put|tried)\b|\beditor'?s note\b|\b(?:not been|wasn't|was not|weren't|were not) independently (?:tested|verified|checked|confirmed|assessed)\b|\bhas not (?:played|tested|verified|independently)\b|\b(?:could not|couldn't|were unable to|was unable to) (?:verify|confirm|check|test)\b|\bwould need to (?:evaluate|test|check|verify)\b|\bfrom promotional material\b|\bon a MaxCrit account\b|\b(?:our own (?:account|save|game)|ourselves|on our end)\b/i;
      const EXC2 = /\bMaxCrit (?:has|have|did|does)(?: not|n.t| never) \w+|\b(?:no|nobody at|no one at) MaxCrit\b|\b(?:redeemed|tested|entered|tried|benchmarked|played) by MaxCrit\b|\bMaxCrit's own (?:account|phone|device)\b|\b(?:has|have) not (?:redeemed|entered|tried|benchmarked)\b|\bon our side\b|\bfrom our account\b|\buntested on\b/i;
      const m = body.match(EXC) || body.match(EXC2); if (m) e(`research disclaimer in the article: "${m[0]}" (Daniel, 2026-11-30: state player-relevant limits plainly; our own checking gaps go in the verification record)`); }
    if (/\b(we played|in our playthrough|hands-on|we tested)\b/i.test(body) && !fm.hands_on) e("hands-on claim without hands_on: true (we only write impressions of games we actually played)");
  }
}

// Built site: every internal link resolves, and no Hungarian leaked from the template
for (const r of load("src/_data/releases.yml")) {
  if (!games[r.game]) errors.push(`releases.yml: unknown game ${r.game}`);
  if (!fs.existsSync("src/content" + String(r.url).replace(/\.html$/, ".md"))) errors.push(`releases.yml: ${r.game} links to a missing story (${r.url})`);
  if ((r.date ? 1 : 0) + (r.when ? 1 : 0) !== 1 || isNaN(new Date(r.date || r.sort)) || !r.checked) errors.push(`releases.yml: ${r.game} needs a date, or when + sort, and checked`);
}
for (const [s, g] of Object.entries(games)) if (!g.noicon && !fs.existsSync(`src/assets/img/icons/${s}.webp`)) errors.push(`games.yml: ${s} has no icon (src/assets/img/icons/${s}.webp); add the official app icon or set noicon: true`);
if (!fs.existsSync("_site")) errors.push("_site missing: run npx @11ty/eleventy first");
else {
  const htmlFiles = [];
  const walk = (d) => { for (const x of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, x.name); if (x.isDirectory()) walk(p); else if (p.endsWith(".html")) htmlFiles.push(p); } };
  walk("_site");
  const HU = /[őűŐŰ]|\b(hírek|összes|főoldal|rovat|műfaj|forrás|szerkesztő|megjelent|olvasási|kép:)\b/i;
  for (const p of htmlFiles) {
    const html = fs.readFileSync(p, "utf8");
    for (const m of html.matchAll(/href="([^"#?]+)/g)) {
      const h = m[1];
      if (/^(https?:|mailto:|data:)/.test(h) || /['+]/.test(h)) continue; // external, or a link built in inline JS
      let target = path.normalize(h.startsWith("/") ? path.join("_site", h) : path.join(path.dirname(p), h));
      if (h.endsWith("/") || h === "." || h === "./") target = path.join(target, "index.html");
      else if (!path.extname(target) && fs.existsSync(target + ".html")) target += ".html";
      if (!fs.existsSync(target)) errors.push(`${p}: broken link ${h}`);
    }
    const visible = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, " ");
    const hit = visible.match(HU);
    if (hit) errors.push(`${p}: Hungarian text left over from the template: "${hit[0]}"`);
  }
}


// Homepage and feed regression checks (2026-11-25): news surfaces may only link news, the ticker only full news,
// and the featured carousel must spread across games.
if (fs.existsSync("_site/index.html")) {
  const shorts = new Set(fs.readdirSync("src/content/news").filter((f) => /\ntype:\s*short\s*\n/.test(fs.readFileSync("src/content/news/" + f, "utf8"))).map((f) => f.replace(/\.md$/, "")));
  const hrefs = (html) => [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]).filter((h) => !/^(https?:|#|mailto:)/.test(h));
  const isNews = (h) => /(^|\/)news\/[^/.]+(\.html)?$/.test(h);
  const slugOf = (h) => h.replace(/^.*\//, "").replace(/\.html$/, "");
  const grab = (html, re) => { const m = html.match(re); return m ? m[1] : null; };
  const home = fs.readFileSync("_site/index.html", "utf8");
  const zones = {
    "top stories": grab(home, /<section class="gw nw"[^>]*>([\s\S]*?)<div class="gw-f/),
    "headline line": grab(home, /<div class="nq">([\s\S]*?)<\/ol>/),
    "Latest news feed": grab(home, /<ol class="cg[^"]*" id="gzAll"[^>]*>([\s\S]*?)<\/ol>/),
  };
  for (const [zone, html] of Object.entries(zones)) {
    if (html === null) { errors.push(`index.html: could not find the ${zone} (homepage markup changed? update lib/check.js)`); continue; }
    const links = hrefs(html).filter((h) => !/(^|\/)news(\.html)?$/.test(h));
    const bad = links.filter((h) => !isNews(h));
    if (bad.length) errors.push(`index.html: ${zone} links non-news pages: ${bad.slice(0, 3).join(", ")}`);
    if (zone !== "Latest news feed") { const s = links.filter((h) => shorts.has(slugOf(h))); if (s.length) errors.push(`index.html: ${zone} shows short news: ${s.slice(0, 3).join(", ")}`); }
  }
  const slides = [...(zones["top stories"] || "").matchAll(/<h2><a href="([^"]+)"/g)].map((m) => slugOf(m[1]));
  const gamesOf = new Set(slides.map((s) => { const f = "src/content/news/" + s + ".md"; return fs.existsSync(f) ? (fs.readFileSync(f, "utf8").match(/\ntitles:\s*\n-\s*(\S+)/) || [])[1] || s : s; }));
  if (slides.length !== 6) errors.push(`index.html: ${slides.length} top stories, expected 6`);
  if (gamesOf.size < Math.min(5, slides.length)) errors.push(`index.html: top stories cover only ${gamesOf.size} game(s) across ${slides.length} stories`);
  // No news story twice on the homepage: the stories a visitor sees (the feed starts with nine), gacha, features and the genre browser's own tabs
  const top = [...slides, ...hrefs(grab(home, /<div class="td-n">[\s\S]*?<ol>([\s\S]*?)<\/ol>/) || "").map(slugOf), ...hrefs(zones["Latest news feed"] || "").filter(isNews).map(slugOf).slice(0, 9)];
  top.push(...hrefs(grab(home, /<section class="dz"[^>]*>([\s\S]*?)<\/section>/) || "").filter((h) => /(^|\/)news\/[^/.]+(\.html)?$/.test(h)).map(slugOf));
  const twice = top.filter((x, k) => top.indexOf(x) !== k);
  if (twice.length) errors.push(`index.html: story shown twice near the top: ${twice.slice(0, 3).join(", ")}`);
  const hot = hrefs(grab(home, /<nav class="hotbar"[^>]*>([\s\S]*?)<\/nav>/) || "");
  if (hot.length !== 4) errors.push(`HOT bar: ${hot.length} links, expected 4 (src/_data/hotbar.yml)`);
  for (const f of ["_site/news.html", "_site/feed.xml"]) {
    if (!fs.existsSync(f)) continue;
    const html = fs.readFileSync(f, "utf8");
    const items = f.endsWith(".xml") ? [...html.matchAll(/<link>([^<]+)<\/link>/g)].map((m) => m[1]).slice(1) : hrefs(grab(html, /<div class="lr-main">([\s\S]*?)<\/section>/) || html);
    const bad = items.filter((h) => /(^|\/)hub\/[a-z-]+\/[^/]+/.test(h));
    if (bad.length) errors.push(`${f}: news archive or feed lists hub pages: ${bad.slice(0, 3).join(", ")}`);
  }
}


// Facebook / Open Graph regression checks (2026-11-25): every article needs a title, description, canonical og:url,
// and an absolute HTTPS og:image that exists locally with the declared size.
{
  const dims = (f) => { const b = fs.readFileSync(f); if (b[0] === 0x89) return [b.readUInt32BE(16), b.readUInt32BE(20)]; let i = 2; while (i < b.length && b[i] === 0xff) { const m = b[i + 1], l = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + l; } return null; };
  const pages = [];
  const walkOg = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walkOg(p); else if (/^_site\/(news|hub\/[a-z-]+)\/[^/]+\.html$/.test(p)) pages.push(p); } };
  if (fs.existsSync("_site/news")) { walkOg("_site/news"); walkOg("_site/hub"); }
  let ogBad = 0;
  for (const p of pages) {
    const h = fs.readFileSync(p, "utf8");
    const meta = (k) => (h.match(new RegExp(`<meta property="${k}" content="([^"]*)"`)) || [])[1];
    const canon = (h.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
    const problems = [];
    if (!meta("og:title")) problems.push("no og:title");
    if (!meta("og:description") || meta("og:description").length < 50) problems.push("og:description missing or too short");
    if (!canon || !/^https:\/\/maxcrit\.com\//.test(canon) || /\.html$/.test(canon)) problems.push(`bad canonical ${canon}`);
    if (meta("og:url") !== canon) problems.push("og:url differs from canonical");
    const img = meta("og:image");
    if (!img || !/^https:\/\/maxcrit\.com\/assets\//.test(img)) problems.push(`og:image not an absolute HTTPS site URL: ${img}`);
    else {
      const local = path.join("_site", img.replace("https://maxcrit.com/", ""));
      if (!fs.existsSync(local)) problems.push(`og:image file missing: ${local}`);
      else { const d = dims(local); if (!d || String(d[0]) !== meta("og:image:width") || String(d[1]) !== meta("og:image:height")) problems.push(`og:image size declared ${meta("og:image:width")}x${meta("og:image:height")}, actual ${d}`); else if (d[0] < 600 || d[1] < 315) problems.push(`og:image too small for a large Facebook preview (${d})`); else if (d[0] / d[1] < 1.3) warn.push(`${p}: og:image is ${d[0]}x${d[1]}; Facebook will crop it to 1.91:1`); }
    }
    if (problems.length) { ogBad++; errors.push(`${p}: Open Graph: ${problems.join("; ")}`); }
  }
}

// Legal notice placeholders must be filled before launch
{ const site = fs.readFileSync("src/_data/site.js", "utf8"); const commercial = /commercial:\s*true/.test(site); const ph = (site.match(/"\[[A-Z][^"\]]*\]"/g) || []).filter((x) => commercial || !/ADDRESS\]/.test(x)); if (ph.length === 0) {} else warn.push(`site.js: legal details still placeholders (${ph.length}): ${ph.join(", ")}. Fill them in before launch.`); }
// Style habits from lib/stylecheck.py (the same file Mira runs before delivery). Warnings only:
// filler, steering frames, "Step N:" subheads and articles where "X, not Y" has become a habit.
{
  const r = spawnSync("python3", ["-I", "lib/stylecheck.py", "--json", "src/content/news", "src/content/hub"], { encoding: "utf8" });
  if (r.status !== 0 || !r.stdout) warn.push("stylecheck.py did not run (python3 missing?): style habit warnings skipped");
  else for (const it of JSON.parse(r.stdout)) {
    if (it.level !== "WARN" || !/filler|steering|Step N|habit|review_by|attribution sentences/.test(it.msg)) continue;
    warn.push(`${it.file.replace(/^src\/content\//, "")}${it.line ? ":" + it.line : ""}: ${it.msg}`);
  }
}
if (warn.length) console.log("check.js warnings:\n  " + warn.join("\n  "));
if (errors.length) { console.error("check.js: " + errors.length + " error(s)\n  " + errors.join("\n  ")); process.exit(1); }
console.log("check.js: 0 errors");

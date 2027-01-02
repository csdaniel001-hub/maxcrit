import { codeBook } from "./lib/build/codebook.js";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cleanUrls } from "./lib/build/cleanurls.js";
import { buildImages, buildSmall, WIDTHS } from "./lib/build/images.js";
import { buildCss } from "./lib/build/css.js";
import { inlineIcons } from "./lib/build/preview-inline.js";
import { tableViews } from "./lib/tableviews.js";
import * as yaml from "js-yaml";
import headline from "./lib/headline.js";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// All dates are shown in UTC: the audience is global and publisher announcements are usually in UTC or PT.
const parts = (d) => {
  const x = new Date(d);
  return { y: x.getUTCFullYear(), m: x.getUTCMonth(), d: x.getUTCDate(), wd: x.getUTCDay(), hh: String(x.getUTCHours()).padStart(2, "0"), mm: String(x.getUTCMinutes()).padStart(2, "0"), key: x.toISOString().slice(0, 10) };
};
const slugify = (t) => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function (eleventyConfig) {
  eleventyConfig.addDataExtension("yml,yaml", (contents) => yaml.load(contents));
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/favicon.ico": "favicon.ico" });
  eleventyConfig.addPassthroughCopy({ "src/ads.txt": "ads.txt" });
  eleventyConfig.addPassthroughCopy({ "src/htaccess.txt": ".htaccess" });
  // the stylesheet of the design before 2026-12-29: pages still in a visitor's cache or not yet uploaded keep their look. Safe to delete in February 2027.
  eleventyConfig.addPassthroughCopy({ "src/legacy": "assets/css" });
  // One stylesheet per page: joined, unused rules removed, minified (lib/build/css.js)
  eleventyConfig.on("eleventy.after", async ({ dir }) => {
    const made = await buildImages(dir.output);
    await buildSmall(dir.output);
    if (made) console.log(`[img] encoded ${made} responsive images`);
    const r = await buildCss(dir.output);
    console.log(`[css] site stylesheet ${Math.round(r.before / 1024)} KB -> ${Math.round(r.after / 1024)} KB`);
    if (!process.env.MC_PREVIEW) console.log(`[urls] clean links in ${cleanUrls(dir.output)} files`);
    if (process.env.MC_PREVIEW) console.log(`[preview] inlined game icons in ${inlineIcons(dir.output)} pages`);
  });

  // Relative links, so the built site works from any folder (preview or host root)
  // version tag from the file's own content: a changed page-specific CSS or JS file gets a new address, so no browser mixes old styles with new HTML
  // article headlines and search titles in title case, everywhere they appear (lib/headline.js)
  eleventyConfig.addPreprocessor("headlineCase", "md", (data) => {
    if (!String(data.page?.inputPath || "").includes("/content/")) return;
    if (data.title) data.title = headline(data.title);
    if (data.seo_title) data.seo_title = headline(data.seo_title);
  });
  eleventyConfig.addFilter("fileHash", (f) => createHash("sha1").update(fs.readFileSync("src/assets/" + f)).digest("hex").slice(0, 8));
  eleventyConfig.addFilter("rel", function (target) {
    const from = (this.page && this.page.url) || "/";
    const depth = from.split("/").length - 2;
    return (depth > 0 ? "../".repeat(depth) : "") + String(target).replace(/^\//, "");
  });
  eleventyConfig.addFilter("relp", (target, pre) => (pre || "") + String(target).replace(/^\//, ""));

  // Dates
  eleventyConfig.addFilter("longDate", (d) => { const p = parts(d); return `${MONTHS[p.m]} ${p.d}, ${p.y}`; });
  eleventyConfig.addFilter("shortDate", (d) => { const p = parts(d); return `${MON[p.m]} ${p.d}`; });
  // Google News wants only the last two days of articles in the news sitemap (2026-12-29)
  eleventyConfig.addFilter("lastTwoDays", (arr) => (arr || []).filter((n) => Date.now() - new Date(n.data.published_at) < 48 * 3600e3));
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString());
  // true when the date is within `days` of build time (the site rebuilds on every push)
  eleventyConfig.addFilter("checkedWithin", (d, days) => d && (Date.now() - new Date(d).getTime()) <= days * 864e5);
  eleventyConfig.addFilter("rfc822", (d) => new Date(d).toUTCString());
  eleventyConfig.addFilter("utcTime", (d) => { const p = parts(d); return `${p.hh}:${p.mm}`; });
  eleventyConfig.addFilter("dayLabel", (d, today) => {
    const key = parts(d).key; const y = new Date(new Date(today + "T12:00:00Z").getTime() - 864e5).toISOString().slice(0, 10);
    if (key === today) return "Today"; if (key === y) return "Yesterday"; const p = parts(d); return `${MONTHS[p.m]} ${p.d}`;
  });
  // News river grouped by UTC day
  eleventyConfig.addFilter("byDay", (arr, today) => {
    const y = new Date(new Date(today + "T12:00:00Z").getTime() - 864e5).toISOString().slice(0, 10);
    const out = [];
    for (const n of arr || []) {
      const p = parts(n.data.published_at);
      let g = out[out.length - 1];
      if (!g || g.key !== p.key) { g = { key: p.key, day: p.d, month: MON[p.m], weekday: WEEKDAYS[p.wd], label: p.key === today ? "Today" : p.key === y ? "Yesterday" : "", items: [] }; out.push(g); }
      g.items.push(n);
    }
    return out;
  });

  // Lists
  // Responsive article images (see lib/build/images.js)
  const wbase = (img) => String(img || "").replace(/^\/assets\/img\//, "/assets/img/w/").replace(/\.[^.]+$/, "");
  eleventyConfig.addFilter("wsrc", (img, w) => `${wbase(img)}-${w === 240 && !process.env.MC_PREVIEW ? 240 : WIDTHS.find((x) => x >= (w || 960)) || WIDTHS.at(-1)}.webp`);
  // thumbnails: extra 240 and 640 px copies, made only for pictures a page asks for (buildSmall)
  eleventyConfig.addFilter("thumbset", function (img, widths) { return widths.map((w) => `${eleventyConfig.getFilter("rel").call(this, wbase(img) + "-" + w + ".webp")} ${w}w`).join(", "); });
  eleventyConfig.addFilter("srcset", function (img) { return WIDTHS.map((w) => `${eleventyConfig.getFilter("rel").call(this, wbase(img) + "-" + w + ".webp")} ${w}w`).join(", "); });
  // In-article images: {% figure 1 %} renders the page's figures[0] (front matter) with caption and credit.
  // Official images only, from the article's own sources, at most 3 per article; lib/check.js enforces this.
  const escH = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  eleventyConfig.addShortcode("figure", function (n) {
    const figs = (this.ctx && this.ctx.figures) || [];
    const f = figs[Number(n) - 1];
    if (!f) throw new Error(`figure ${n}: no figures[${Number(n) - 1}] in front matter of ${this.page && this.page.inputPath}`);
    const rel = eleventyConfig.getFilter("rel").bind(this);
    const set = eleventyConfig.getFilter("srcset").call(this, f.src);
    const cap = f.caption ? `${escH(f.caption)} ` : "";
    return `<figure class="mc-fig"><img src="${rel(eleventyConfig.getFilter("wsrc")(f.src, 960))}" srcset="${set}" sizes="(max-width: 760px) 100vw, 720px" alt="${escH(f.alt)}" loading="lazy" decoding="async"><figcaption>${cap}<span class="mc-fig-cr">Image: ${escH(f.credit)} · <a href="${escH(f.source)}" target="_blank" rel="noopener">source ↗</a></span></figcaption></figure>`;
  });
  // Official video, tap to play (approved by Daniel 2026-12-31): {% video %} renders the front matter `video:`.
  // Only our own still picture is on the page; rd.js swaps in the YouTube player after a tap, so nothing loads from
  // YouTube before that. Without JavaScript it is a normal link. One per article; lib/check.js enforces the rules.
  eleventyConfig.addShortcode("video", function () {
    const v = this.ctx && this.ctx.video;
    if (!v || !v.id) throw new Error(`video: no video in front matter of ${this.page && this.page.inputPath}`);
    const rel = eleventyConfig.getFilter("rel").bind(this), set = eleventyConfig.getFilter("srcset").call(this, v.src), label = v.label || "Play trailer";
    const cap = v.caption ? `${escH(v.caption)} ` : "";
    return `<figure class="mc-fig mc-vid"><a class="mv" href="https://www.youtube.com/watch?v=${escH(v.id)}" data-yt="${escH(v.id)}" data-title="${escH(v.title)}" target="_blank" rel="noopener" aria-label="${escH(label)}: ${escH(v.title)}"><span class="mv-p"><img src="${rel(eleventyConfig.getFilter("wsrc")(v.src, 960))}" srcset="${set}" sizes="(max-width: 760px) 100vw, 720px" alt="${escH(v.alt)}" loading="lazy" decoding="async"><span class="mv-o"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.6v14.8a1 1 0 0 0 1.52.85l12-7.4a1 1 0 0 0 0-1.7l-12-7.4A1 1 0 0 0 7 4.6z"/></svg></span></span><span class="mv-b">${escH(label)}<small>${escH(v.length)}</small></span></a><figcaption>${cap}<span class="mc-fig-cr">Video: ${escH(v.channel)} on YouTube</span></figcaption></figure>`;
  });
  // Stable pick from a list by page URL (character heads at article ends)
  eleventyConfig.addFilter("pick", (url, list) => { let h = 0; for (const c of String(url)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return list[h % list.length]; });
  // Undo entity escaping done by computed front matter, so titles are escaped exactly once
  eleventyConfig.addFilter("unent", (v) => String(v ?? "").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">"));
  eleventyConfig.addFilter("limit", (arr, n) => (arr || []).slice(0, n));
  // Related items that don't change every time something new is published (2026-11-26):
  // up to 2 newest from the same game, then older items from the same game, the same genre, then any older item.
  eleventyConfig.addFilter("relatedStable", (arr, url, titles, genres, pub, n = 4) => {
    const all = (arr || []).filter((x) => x.url !== url), t = new Date(pub), g = (titles || [])[0], ge = (genres || [])[0];
    const same = all.filter((x) => g && (x.data.titles || []).includes(g));
    const older = (xs) => xs.filter((x) => new Date(x.data.published_at) < t);
    const out = [];
    const add = (xs, max) => { for (const x of xs) { if (out.length >= n || (max !== undefined && max <= 0)) break; if (!out.includes(x)) { out.push(x); if (max !== undefined) max--; } } };
    add(same, 2);
    add(older(same));
    add(older(all.filter((x) => ge && (x.data.genres || []).includes(ge))));
    add(older(all));
    return out;
  });
  eleventyConfig.addFilter("exclude", (arr, url) => (arr || []).filter((x) => x.url !== url));
  // Homepage news slider: the hand-picked stories that are fresh enough, then the newest full stories of other games. The hand-picked top story always leads
  eleventyConfig.addFilter("newsSlides", (news, picks, hero) => {
    const by = new Map((news || []).map((n) => [n.fileSlug, n])), out = [], has = (n) => out.some((o) => o.n.url === n.url), game = (n) => (n.data.titles || [])[0] || n.url;
    for (const p of picks || []) { const n = by.get(p.story); if (n && !has(n) && Date.now() - new Date(n.data.published_at) < 4 * 864e5) out.push({ ...p, n }); }
    for (const n of news || []) { if (out.length >= 6) break; if (n.data.image && !["short", "feature"].includes(n.data.type) && !has(n) && !out.some((o) => game(o.n) === game(n))) out.push({ n }); }
    const lead = (hero || [])[0], i = lead ? out.findIndex((o) => o.n.url === lead.url) : -1;
    if (lead && i !== 0) out.unshift(i > 0 ? out.splice(i, 1)[0] : { n: lead });
    return out.slice(0, 6);
  });
  eleventyConfig.addFilter("iso", (d) => new Date(d).toISOString());
  eleventyConfig.addFilter("pluck", (arr, k) => (arr || []).map((x) => x[k]));
  eleventyConfig.addFilter("fullNews", (arr) => (arr || []).filter((x) => x.data.type !== "short"));
  // News page: the lead is the slider pick marked "page: true" (or the second pick), so the page doesn't open with the homepage's first picture
  eleventyConfig.addFilter("newsPageLead", (news, picks) => {
    const by = new Map((news || []).map((n) => [n.fileSlug, n])), ok = (picks || []).map((p) => ({ ...p, n: by.get(p.story) })).filter((p) => p.n && Date.now() - new Date(p.n.data.published_at) < 4 * 864e5);
    return ok.find((p) => p.page) || ok[1] || ok[0] || { n: (news || []).find((n) => n.data.type !== "short") };
  });
  // One day of the News page: the lead story of the page is left out, a full story stands first. Every day opens with nine stories at most, so the page doesn't show how many we write
  eleventyConfig.addFilter("dayStories", (items, hero) => {
    const l = (items || []).filter((n) => !hero || n.url !== hero.url), k = l.findIndex((n) => n.data.type !== "short");
    if (k > 0) l.unshift(l.splice(k, 1)[0]);
    return { items: l, lead: l.length < (items || []).length, show: Math.min(9, l.length) };
  });
  const newsMonths = (news) => { const m = new Map(); for (const n of news || []) { const d = new Date(n.data.published_at), k = d.toISOString().slice(0, 7); if (!m.has(k)) m.set(k, { key: k, name: d.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }), items: [] }); m.get(k).items.push(n); } return [...m.values()]; };
  eleventyConfig.addFilter("newsMonths", newsMonths);
  // Genres page: the boards of genrePage.yml with their games, the newest guide and the newest story (two stories when a genre has no guide). No page stands there twice
  eleventyConfig.addFilter("genreBoards", (boards, nav, news, hub, all, rank, games) => {
    const used = new Set(), spans = [7, 5, 5, 7], first = (n) => (n.data.genres || [])[0], byDate = (a, b) => new Date(b.data.published_at) - new Date(a.data.published_at); let k = 0;
    const main = new Map((rank || []).map((r) => [r.slug, tally(all.filter((n) => (n.data.titles || []).length === 1 && n.data.titles[0] === r.slug).map(first).filter(Boolean))[0]]));
    return (boards || []).map((b) => {
      const g = (nav || []).find((x) => x.slug === b.slug) || {}, take = (l) => { const n = l.find((x) => first(x) === b.slug && x.data.image && !used.has(x.url)); if (n) used.add(n.url); return n; };
      const guide = take(hub.filter((n) => n.data.hub_type === "guides").sort(byDate)) || take(hub.filter((n) => n.data.hub_type === "builds").sort(byDate)), full = news.filter((n) => n.data.type !== "short");
      const read = [guide && { label: guide.data.hub_type === "builds" ? "Newest build" : "Newest guide", n: guide }, { label: "Latest news", n: take(full) || take(news) }, !guide && { label: "More news", n: take(full) || take(news) }].filter((x) => x && x.n);
      return { ...b, name: g.name, games: (rank || []).filter((r) => main.get(r.slug) === b.slug && !/[\u3040-\u9fff]/.test((games[r.slug] || {}).name || "")).map((r) => r.slug), read, span: b.wide ? 12 : spans[k++ % 4] };
    });
  });
  eleventyConfig.addFilter("weekGames", (news, n) => { const c = new Map(); for (const x of news || []) { const g = (x.data.titles || [])[0]; if (g && !x.data.roundup && Date.now() - new Date(x.data.published_at) < 7 * 864e5) c.set(g, (c.get(g) || 0) + 1); } return [...c].map(([slug, k]) => ({ slug, n: k })).filter((x) => x.n > 1).sort((a, b) => b.n - a.n).slice(0, n); });
  eleventyConfig.addFilter("notIn", (arr, others) => { const u = new Set((others || []).map((x) => x.url)); return (arr || []).filter((x) => !u.has(x.url)); });
  eleventyConfig.addFilter("notGenre", (arr, g) => (arr || []).filter((n) => !(n.data.genres || []).includes(g)));
  // homepage genre rows: rotate layouts so consecutive genres don't look the same; "duo" puts two genres side by side
  eleventyConfig.addFilter("genreRows", (big) => {
    const kinds = ["list", "cards", "mosaic", "duo"]; const rows = []; let i = 0, k = 0, lists = 0;
    while (i < (big || []).length) {
      let kind = kinds[k % kinds.length];
      if (kind === "duo" && i + 1 >= big.length) kind = "cards";
      if (kind === "duo") { rows.push({ kind, items: [big[i], big[i + 1]] }); i += 2; }
      else { rows.push({ kind, items: [big[i]], flip: kind === "list" ? (lists++ % 2 === 1) : false }); i += 1; }
      k++;
    }
    return rows;
  });
  eleventyConfig.addFilter("byGenre", (arr, g) => (arr || []).filter((n) => (n.data.genres || []).includes(g)));
  eleventyConfig.addFilter("byPlatform", (arr, p) => (arr || []).filter((n) => (n.data.platforms || []).includes(p)));
  eleventyConfig.addFilter("byTopic", (arr, t) => (arr || []).filter((n) => (n.data.topics || []).includes(t)));
  eleventyConfig.addFilter("byGame", (arr, g) => (arr || []).filter((n) => (n.data.titles || []).includes(g)));
  // The one game a story is about: its only title, or the title its headline names. Roundups have none.
  const gname = (s, games) => { const g = games && games[s]; return g ? g.name.replace("Goddess of Victory: ", "").replace(/ \([^)]*\)/g, "") : ""; };
  eleventyConfig.addFilter("gname", gname);
  const storyGame = (d, games) => { const t = (d && d.titles) || []; if (t.length === 1) return games[t[0]] ? t[0] : ""; const h = String((d && d.title) || "").toLowerCase(); return t.find((s) => games[s] && h.includes(gname(s, games).toLowerCase())) || ""; };
  eleventyConfig.addFilter("storyGame", storyGame);
  // Games of a list, most frequent first (icon filter on list pages)
  eleventyConfig.addFilter("gamesOf", (arr, games) => { const c = {}; (arr || []).forEach((n) => { const g = (n.data.titles || [])[0]; if (g && games[g] && !games[g].noicon) c[g] = (c[g] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a]); });
  eleventyConfig.addFilter("hasIcon", (arr, games) => (arr || []).filter((r) => games[r.slug] && !games[r.slug].noicon));
  eleventyConfig.addFilter("iconFirst", (arr, games) => [...(arr || [])].sort((a, b) => (games[a].noicon ? 1 : 0) - (games[b].noicon ? 1 : 0)));
  let urls = null;
  eleventyConfig.on("eleventy.before", () => { urls = null; });
  eleventyConfig.addFilter("byUrl", (arr, u) => { if (!urls) urls = new Map((arr || []).map((n) => [n.url.replace(/\.html$/, ""), n])); return urls.get(String(u).replace(/\.html$/, "")); });
  // Deadline labels without the game's own name in front: the name stands above them
  eleventyConfig.addFilter("eventLabel", (l, s, games) => { let x = String(l); for (const p of [games[s] && games[s].name, gname(s, games), "NIKKE", "P5X", "BD2", "HSR"]) if (p && x.startsWith(p) && /^[:\s]/.test(x.slice(p.length))) x = x.slice(p.length).replace(/^[:\s]+/, ""); x = x.replace(/^\([^)]*\): */, "").replace(/ ends$/, ""); return x.charAt(0).toUpperCase() + x.slice(1); });
  // Homepage pictures: a story with lead: true opens Latest news while it is among the newest nine; image_zoom marks art with a wide empty side, shown last in Features
  eleventyConfig.addFilter("leadFirst", (arr) => { const i = (arr || []).slice(0, 9).findIndex((n) => n.data.lead); return i > 0 ? [arr[i], ...arr.slice(0, i), ...arr.slice(i + 1)] : arr; });
  eleventyConfig.addFilter("wideLast", (arr) => [...(arr || [])].sort((a, b) => (a.data.image_zoom ? 1 : 0) - (b.data.image_zoom ? 1 : 0)));
  // Release calendar (src/_data/releases.yml). A day counts as passed once it is over everywhere (UTC-12)
  const relDay = (r) => new Date(r.date || r.sort).toISOString().slice(0, 10);
  const relOpen = (l) => { const t = new Date(Date.now() - 12 * 36e5).toISOString().slice(0, 10); return (l || []).filter((r) => relDay(r) >= t).sort((a, b) => relDay(a).localeCompare(relDay(b))); };
  eleventyConfig.addFilter("relDated", (l) => relOpen(l).filter((r) => r.date).map((r) => ({ ...r, day: relDay(r) })));
  // Homepage "Coming up" block. big: the next release marked star (or big); days: the next five other release days, one game each, the one most readers can play;
  // ring: every day of the current month; later: three games that only have a window
  // "Ending first" on the homepage: codes, free loot and banners have their own boxes there
  eleventyConfig.addFilter("skipFirst", (l) => (l || []).slice(1));
  eleventyConfig.addFilter("concat", (a, b) => [...(a || []), ...(b || [])]);
  // our own pages about one game, one link per type: the newest page of each
  eleventyConfig.addFilter("gamePages", (hub, g) => [["codes", "Codes"], ["guides", "Guide"], ["builds", "Build"], ["events", "Events"], ["banners", "Banners"]].map(([t, name]) => { const p = (hub || []).filter((n) => n.data.hub_type === t && (n.data.titles || []).length === 1 && n.data.titles[0] === g).sort((a, b) => new Date(b.data.updated_at || b.data.published_at) - new Date(a.data.updated_at || a.data.published_at))[0]; return p && { name, url: p.url }; }).filter(Boolean).slice(0, 3));
  // "Don't miss": hand-picked stories up to 14 days old, then older full stories, each game once, never one that is already used above
  eleventyConfig.addFilter("dontMiss", (news, picks, ...used) => { const u = new Set(used.flat().map((n) => n.url)), out = [], g = new Set(), slug = (n) => n.url.split("/").pop().replace(".html", ""), add = (n, pos) => { const t = (n.data.titles || [])[0]; if (out.length < 7 && !u.has(n.url) && !(t && g.has(t))) { u.add(n.url); if (t) g.add(t); out.push({ n, pos }); } };
    for (const p of picks || []) { const n = (news || []).find((x) => slug(x) === p.story); if (n && Date.now() - new Date(n.data.published_at) < 14 * 864e5) add(n, p.pos); }
    for (const n of (news || []).slice(45)) if (n.data.type !== "short" && n.data.title.length < 62) add(n);
    return out; });
  eleventyConfig.addFilter("lastCalls", (l) => (l || []).filter((t) => t.kind !== "banner" && t.kind !== "code" && !t.loot && !/\b(codes?|coupons?)\b/i.test(t.label)));
  // the big guide spot goes to the newest guide whose game is not already a big picture above it
  eleventyConfig.addFilter("freshGame", (l, ...used) => { const u = new Set(used.flat().flatMap((n) => n.data.titles || [])), g = (n) => (n.data.titles || [])[0], k = (l || []).findIndex((n) => g(n) && !u.has(g(n))); return k > 0 ? [l[k], ...l.filter((_, i) => i !== k)] : l; });
  eleventyConfig.addFilter("comingUp", (l) => {
    const now = new Date(), today = now.toISOString().slice(0, 10), open = relOpen(l).map((r) => ({ ...r, day: relDay(r) })), dated = open.filter((r) => r.date && r.day >= today);
    const big = dated.find((r) => r.star) || dated.find((r) => r.big) || dated[0], by = new Map();
    for (const r of dated) if (r.day !== (big && big.day)) { if (!by.has(r.day)) by.set(r.day, []); by.get(r.day).push(r); }
    const Y = now.getUTCFullYear(), mo = now.getUTCMonth(), n = new Date(Date.UTC(Y, mo + 1, 0)).getUTCDate(), lit = new Set((l || []).filter((r) => r.date).map(relDay)), ring = [];
    // the wheel (viewBox -230 to 230): up to eight launch days as picture segments with a date band, inside them one bar per day of the month (longer = more launches)
    const at = (rad, deg) => { const a = (deg - 90) * Math.PI / 180; return [+(rad * Math.cos(a)).toFixed(2), +(rad * Math.sin(a)).toFixed(2)]; }, P = (rad, deg) => at(rad, deg).join(" ");
    const sector = (r, R, a, b) => `M${P(R, a)}A${R} ${R} 0 0 1 ${P(R, b)}L${P(r, b)}A${r} ${r} 0 0 0 ${P(r, a)}Z`, step = 360 / n;
    const all = [...by.values()].map((g) => ({ ...(g.find((r) => r.big && !r.where) || g.find((r) => !r.where) || g[0]), more: g.length - 1 }));
    if (big) all.push({ ...big, more: dated.filter((r) => r.day === big.day).length - 1 });
    const spin = all.sort((a, b) => a.day.localeCompare(b.day)), first8 = spin.slice(0, 8);
    if (big && !first8.some((r) => r.day === big.day)) first8[7] = spin.find((r) => r.day === big.day);
    const W = 360 / first8.length;
    const wheel = first8.map((r, k) => {
      const a = k * W + 1.3, b = (k + 1) * W - 1.3, m = (a + b) / 2, low = m > 95 && m < 265, pts = []; for (let t = 0; t <= 10; t++) { pts.push(at(218, a + (b - a) * t / 10), at(150, a + (b - a) * t / 10)); }
      const x0 = Math.min(...pts.map((p) => p[0])), x1 = Math.max(...pts.map((p) => p[0])), y0 = Math.min(...pts.map((p) => p[1])), y1 = Math.max(...pts.map((p) => p[1])), bw = x1 - x0, bh = y1 - y0;
      const [fx, fy, z] = String(r.seg || r.col || r.pos || "50% 30% 1").split(" ").map((v) => parseFloat(v)), zoom = z || 1, iw = Math.max(bw, bh * 16 / 9) * zoom, ih = iw * 9 / 16, d = new Date(r.day);
      const same = r.day.slice(0, 7) === today.slice(0, 7), to = same ? (d.getUTCDate() - .5) * step : 359;
      return { ...r, left: Math.round((Date.parse(r.day) - Date.parse(today)) / 864e5), to: +to.toFixed(2), on: big && r.day === big.day, pic: r.pic, path: sector(151, 218, a, b), band: sector(127, 151, a, b), edge: `M${P(223, a)}A223 223 0 0 1 ${P(223, b)}`, mid: +m.toFixed(2), line: low ? `M${P(143.5, b)}A143.5 143.5 0 0 0 ${P(143.5, a)}` : `M${P(134.5, a)}A134.5 134.5 0 0 1 ${P(134.5, b)}`, push: P(5, m), ix: +(x0 - (iw - bw) * (fx || 50) / 100).toFixed(1), iy: +(y0 - (ih - bh) * (isNaN(fy) ? 30 : fy) / 100).toFixed(1), iw: +iw.toFixed(1), ih: +ih.toFixed(1) };
    });
    // the columns: one game per day after the wheel, topped up with games that share a day with one on the wheel
    const shown = new Set(wheel.map((r) => r.url)), end = wheel.length ? wheel[wheel.length - 1].day : "", rest = dated.filter((r) => !shown.has(r.url)), seen = new Set(), days = [];
    for (const r of rest) if (r.day > end && !seen.has(r.day)) { seen.add(r.day); days.push(r); }
    for (const r of rest) if (days.length < 5 && !days.includes(r)) days.push(r);
    days.splice(5); days.sort((a, b) => a.day.localeCompare(b.day));
    for (let d = 1; d <= n; d++) { const day = new Date(Date.UTC(Y, mo, d)).toISOString().slice(0, 10), c = (l || []).filter((r) => r.date && relDay(r) === day).length, m = (d - .5) * step; ring.push({ d, c: [c ? "on" : "", day < today ? "was" : day === today ? "now" : "", big && day === big.day ? "top" : ""].join(" ").trim(), x: P(99, m), y: P(99 + [5, 11, 15, 19][Math.min(3, c)], m) }); }
    const sel = wheel.find((r) => r.on) || wheel[0];
    // the arm: a wedge as wide as the picked slice, so hub, date band and picture read as one piece; small round corners where it leaves the hub
    const hw = W / 2 - 1.3, out = (rad, deg) => { const [x, y] = at(rad, deg); return `${x} ${(y - 5).toFixed(2)}`; }, arm = `M${P(83, -hw - 9)}Q${P(86, -hw - .5)} ${out(97, -hw)}L${out(130, -hw)}A130 130 0 0 1 ${out(130, hw)}L${out(97, hw)}Q${P(86, hw + .5)} ${P(83, hw + 9)}Z`;
    for (const t of ring) t.hid = sel && Math.abs(((t.d - .5) * step - sel.mid + 540) % 360 - 180) < hw + 5;
    return { big, left: big ? Math.round((Date.parse(big.day) - Date.parse(today)) / 864e5) : 0, days, wheel, ring, arm, sel, now: now.getUTCDate(), month: now.toLocaleDateString("en-US", { timeZone: "UTC", month: "long" }), count: dated.filter((r) => r.day.slice(0, 7) === today.slice(0, 7)).length, all: open.length, later: open.filter((r) => !r.date).slice(0, 3) };
  });
  // Releases our readers can download themselves: no single-country launches
  eleventyConfig.addFilter("openHere", (l) => (l || []).filter((r) => !r.where));
  eleventyConfig.addFilter("relLater", (l) => relOpen(l).filter((r) => !r.date));
  // Months with their games. w: columns of three a tile takes, so that every row is full
  eleventyConfig.addFilter("relMonths", (l) => {
    const m = new Map();
    for (const r of relOpen(l).filter((r) => r.date)) { const k = relDay(r).slice(0, 7); if (!m.has(k)) m.set(k, []); m.get(k).push({ ...r, day: relDay(r), w: 1 }); }
    return [...m].map(([k, items]) => {
      let two = (3 - (items.length % 3)) % 3;
      if (items.length === 1) items[0].w = 3;
      else for (let i = 0; i < items.length;) { const left = items.length - i, pair = two && (left <= two * 2 || items[i].big || items[i + 1]?.big); if (pair) { (items[i + 1]?.big ? items[i + 1] : items[i]).w = 2; two--; i += 2; } else i += 3; }
      const d = new Date(k + "-15"); return { key: k, name: d.toLocaleDateString("en-US", { month: "long", timeZone: "UTC" }), year: k.slice(0, 4), items };
    });
  });
  eleventyConfig.addFilter("dayPart", (s, p) => new Date(s).toLocaleDateString("en-US", { timeZone: "UTC", ...(p === "d" ? { day: "numeric" } : p === "M" ? { month: "long" } : p === "m" ? { month: "short" } : { weekday: "long" }) }));
  // Breadcrumbs above every page header (base.njk): [name, link]; the page you are on has no link. Articles end with their genre, the headline follows right below
  eleventyConfig.addFilter("trail", (url, d) => {
    const u = String(url || "").replace(/\/page\/\d+(?=\.html$)/, "").replace(/\.html$/, ""), nm = (l, s) => ((l || []).find((x) => x.slug === s) || {}).name, hub = ["Player Hub", "/hub.html"], end = (...x) => [["Home", "/index.html"], ...x];
    if (d.article) return end(...(d.hubType ? [hub, [nm(d.hubTypes, d.hubType), `/hub/${d.hubType}.html`]] : [["News", "/news.html"]]), ...(d.genres || []).map((g) => [nm(d.genreNav, g), `/genre/${g}.html`]), ...(d.topics || []).map((t) => [nm(d.topicNav, t), `/${t}.html`]));
    const s = u.split("/").filter(Boolean);
    if (!s.length || ["index", "404"].includes(s[0])) return [];
    if (s[0] === "games") return s[1] ? end(["Games A–Z", "/games.html"], [gname(s[1], d.games)]) : end(["Games A–Z"]);
    if (s[0] === "hub") return s[2] ? end(hub, [nm(d.hubTypes, s[1]), `/hub/${s[1]}.html`], [gname(s[2], d.games)]) : s[1] ? end(hub, [nm(d.hubTypes, s[1])]) : end(["Player Hub"]);
    if (s[0] === "genres") return end(["Genres"]);
    if (s[0] === "genre") return end(["Genres", "/genres.html"], [nm(d.genreNav, s[1])]);
    if (s[0] === "platform") return end([nm(d.platformNav, s[1])]);
    if (s[0] === "news") return end(["News"]);
    if (s[0] === "archive") return end(["News", "/news.html"], [new Date(s[1] + "-01T00:00:00Z").toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })]);
    if (s[0] === "features") return end(["News", "/news.html"], ["Features"]);
    if (s[0] === "releases") return end(["Release calendar"]);
    return end([nm(d.topicNav, s[0]) || d.title]);
  });
  // First sentence of a summary; "Mr. Crab" and "5 p.m. local time" don't end one
  eleventyConfig.addFilter("firstSentence", (t) => { const s = String(t || ""); for (const m of s.matchAll(/[.!?](?=\s+[^a-z\s]|\s*$)/g)) { const r = s.slice(0, m.index + 1); if (r.length > 24 && !/(?:^|\s)(?:Mr|Mrs|Ms|Dr|St|vs|No|Vol)\.$/.test(r)) return r; } return s; });
  // Best picture for a game tile: newest piece about that game alone, not a multi-game roundup
  eleventyConfig.addFilter("gamePic", (arr, g) => { const l = (arr || []).filter((n) => (n.data.titles || []).includes(g) && n.data.image); const solo = l.find((n) => !n.data.roundup && (n.data.titles || []).length <= 2); return (solo || l[0] || {}).data?.image; });
  // Stories about one game: single-game pieces first, multi-game roundups only as a fallback
  const soloOf = (arr, g) => { const l = (arr || []).filter((n) => (n.data.titles || []).includes(g)); const solo = l.filter((n) => !n.data.roundup && (n.data.titles || []).length <= 2); return solo.length ? solo : l; };
  eleventyConfig.addFilter("soloByGame", soloOf);
  // Game page helpers: own stories vs roundups that only mention the game, main genre, platforms
  const own = (arr, g) => (arr || []).filter((n) => (n.data.titles || []).includes(g) && !n.data.roundup && (n.data.titles || []).length <= 2);
  eleventyConfig.addFilter("ownByGame", own);
  eleventyConfig.addFilter("mentionsGame", (arr, g) => { const o = new Set(own(arr, g).map((n) => n.url)); return (arr || []).filter((n) => (n.data.titles || []).includes(g) && !o.has(n.url)); });
  const tally = (list) => { const c = {}; list.forEach((x) => { c[x] = (c[x] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a]); };
  eleventyConfig.addFilter("gameGenre", (arr, g) => tally(own(arr, g).flatMap((n) => (n.data.genres || []).slice(0, 1)))[0] || "");
  eleventyConfig.addFilter("gamePlatforms", (arr, g) => tally(own(arr, g).flatMap((n) => n.data.platforms || [])));
  eleventyConfig.addFilter("gameGacha", (arr, g) => (arr || []).some((n) => (n.data.titles || []).includes(g) && (n.data.topics || []).includes("gacha")));
  eleventyConfig.addFilter("gamesInGenre", (games, arr, genre, not) => Object.keys(games || {}).filter((s) => s !== not && genre && tally(own(arr, s).flatMap((n) => (n.data.genres || []).slice(0, 1)))[0] === genre));
  // Game slugs ordered by how many stories they have
  eleventyConfig.addFilter("gameRank", (games, arr) => Object.keys(games || {}).map((g) => ({ slug: g, n: soloOf(arr, g).length })).filter((x) => x.n).sort((x, y) => y.n - x.n));
  eleventyConfig.addFilter("byHub", (arr) => (arr || []).filter((n) => n.data.hub_type));
  eleventyConfig.addFilter("notHub", (arr) => (arr || []).filter((n) => !n.data.hub_type));
  eleventyConfig.addFilter("byHubType", (arr, t) => (arr || []).filter((n) => n.data.hub_type === t));
  // Hub type listings (2026-12-05, Daniel): most recently updated first, so refreshed trackers rise to the top
  // Date a card shows and sorts by: news keep their publish date (a later fix doesn't make an old story "new"); hub pages show when they were last checked (2026-12-12)
  const shown = (d) => (d && d.hub_type ? (d.updated_at || d.published_at) : (d && d.published_at) || d.updated_at);
  eleventyConfig.addFilter("pd", shown);
  // News bodies: link the first plain-text mention of the story's game to its game page, so every story links into the site (2026-12-12)
  eleventyConfig.addTransform("gameLink", function (html) {
    const inp = (this.page && this.page.inputPath) || "", out = (this.page && this.page.outputPath) || "";
    if (!out.endsWith(".html") || !inp.includes("/content/news/")) return html;
    const g = html.match(/<a class="gz-rtitle kx-gt" href="([^"]*games\/[a-z0-9-]+(?:\.html)?)">[\s\S]*?<span>([^<]+)<\/span>/);
    const start = html.indexOf('<div class="gz-prose">'); if (!g || start < 0) return html;
    const href = g[1], name = g[2].replace(/&amp;/g, "&"), esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/&/g, "&(?:amp;)?").replace(/'/g, "(?:'|&#39;)");
    const end = html.indexOf("</div>", start); let body = html.slice(start, end);
    if (body.includes(href.replace(/^.*games\//, "games/").replace(/\.html$/, ""))) return html;
    let done = false;
    body = body.replace(/<p>([\s\S]*?)<\/p>/g, (pm, inner) => {
      if (done) return pm;
      const parts = inner.split(/(<a\b[\s\S]*?<\/a>|<[^>]+>)/);
      for (let i = 0; i < parts.length; i++) { if (i % 2) continue; const re = new RegExp("(^|[^\\w])(" + esc + ")(?![\\w])"); const mm = parts[i].match(re); if (mm) { parts[i] = parts[i].replace(re, (x, pre, nm) => `${pre}<a href="${href}">${nm}</a>`); done = true; break; } }
      return "<p>" + parts.join("") + "</p>";
    });
    return html.slice(0, start) + body + html.slice(end);
  });
  // Phones stack article tables and hide the heading row, so every cell after the first carries its column heading (2026-12-24)
  eleventyConfig.addTransform("tableLabels", function (html) {
    const out = (this.page && this.page.outputPath) || "";
    if (!out.endsWith(".html") || !html.includes('<div class="gz-prose">')) return html;
    return html.replace(/<table>\s*<thead>([\s\S]*?)<\/thead>([\s\S]*?)<\/table>/g, (m, head, rows, at) => {
      const th = [...head.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((x) => x[1].replace(/<[^>]+>/g, "").replace(/"/g, "&quot;").trim());
      if (th.length < 3) return m;
      return m.replace(/<tr>([\s\S]*?)<\/tr>/g, (row) => { let i = -1; return row.replace(/<td(?=[\s>])/g, (td) => { i++; return i && th[i] ? `<td data-th="${th[i]}"` : td; }); });
    });
  });
  // Redeem codes in an article's code table become tap-to-copy buttons (cockpit.js does the copying) (2026-12-28)
  eleventyConfig.addTransform("codeButtons", function (html) {
    const out = (this.page && this.page.outputPath) || "";
    if (!out.endsWith(".html") || !html.includes('<div class="gz-prose">')) return html;
    return html.replace(/<table>\s*<thead>([\s\S]*?)<\/thead>([\s\S]*?)<\/table>/g, (m, head, rows, at) => {
      const first = ((head.match(/<th[^>]*>([\s\S]*?)<\/th>/) || [])[1] || "").replace(/<[^>]+>/g, "").trim();
      if (!/^(redeem |active |new |cd[- ]?key|coupon )*(codes?|cd[- ]?keys?|coupons?)$/i.test(first)) return m;
      // expired codes stay plain text
      const over = /expired|retired|older|no longer|ended|past codes/i, heads = html.slice(0, at).match(/<h[23][^>]*>[\s\S]*?<\/h[23]>/g) || [];
      if (over.test((heads.pop() || "").replace(/<[^>]+>/g, ""))) return m;
      return m.replace(/<tr>[\s\S]*?<\/tr>/g, (tr) => (/\b(expired|ended|retired)\b/i.test(tr) ? tr : tr.replace(/<code>([^<\s]{4,40})<\/code>/g, (x, c) => `<button type="button" class="cpb" data-c="${c}">${c}</button>`)));
    });
  });
  // Article tables become timelines, change lists, ladders, tickets or open rows (lib/tableviews.js, 2026-12-29)
  const artBook = yaml.load(fs.readFileSync("src/_data/characterArt.yml", "utf8"));
  const artFor = (inp) => { if (!inp || !inp.endsWith(".md")) return null; const m = fs.readFileSync(inp, "utf8").match(/^titles: *\[?(?:\s*- *)?["']?([a-z0-9-]+)/m); return m ? artBook[m[1]] : null; };
  eleventyConfig.addTransform("tableViews", function (html) {
    const out = (this.page && this.page.outputPath) || "";
    return out.endsWith(".html") && html.includes('<div class="gz-prose">') ? tableViews(html, artFor(this.page.inputPath)) : html;
  });
  // Ads inside longer articles: before the first heading that follows an intro, and again three headings later. Never next to a code table.
  eleventyConfig.addTransform("articleAds", function (html) {
    const inp = (this.page && this.page.inputPath) || "", out = (this.page && this.page.outputPath) || "";
    if (!out.endsWith(".html") || !/\/content\/(news|hub)\//.test(inp)) return html;
    const s = html.indexOf('<div class="gz-prose">'), e = html.search(/<section class="(faq|src)"/); if (s < 0 || e < 0) return html;
    const body = html.slice(s, e), parts = body.split(/(?=<h2[ >])/), words = (x) => x.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    if (words(body) < 350 || parts.length < 3 || body.includes("class=\"gv\"")) return html;
    const codes = (x) => /class="cpb"/.test(x), spot = '<div class="ad ad-ia" data-ad="ia"><small>Advertisement</small></div>';
    let last = -9, n = 0, since = 0;
    for (let i = 1; i < parts.length && n < 3; i++) {
      since += words(parts[i - 1].replace(spot, ""));
      if (i - last < 2 || since < (n ? 350 : 60) || codes(parts[i]) || codes(parts[i - 1])) continue;
      parts[i] = spot + parts[i]; last = i; n++; since = 0;
    }
    return html.slice(0, s) + parts.join("") + html.slice(e);
  });
  // Entries of a dated list (codes.yml, timers.yml) that have not ended yet, soonest first
  const live = (arr) => (arr || []).filter((x) => new Date(x.ends) > new Date()).sort((x, y) => new Date(x.ends) - new Date(y.ends));
  eleventyConfig.addFilter("live", live);
  // Gacha banner timeline: five full weeks from this Monday (UTC) plus a bit. Keep the maths in step with cockpit.js.
  // Homepage tiles: the next moments worth knowing. A banner counts twice: until it opens, then until it ends.
  // "Free loot" (timers with a loot text, first to end first, one per game) and the live banners that have a picture
  eleventyConfig.addFilter("lootAndBanners", (arr) => {
    const now = Date.now(), one = (l) => { const s = new Set(); return l.filter((t) => !s.has(t.game) && s.add(t.game)); };
    const up = (arr || []).filter((t) => Date.parse(t.ends) > now).sort((a, b) => Date.parse(a.ends) - Date.parse(b.ends));
    return { loot: one(up.filter((t) => t.loot)).slice(0, 14), banners: one(up.filter((t) => t.line && t.pic && !/banners?$/.test(t.line) && !(t.opens && Date.parse(t.opens) > now)).sort((a, b) => !a.face - !b.face)).slice(0, 10) };
  });
  eleventyConfig.addFilter("bannerLine", (arr) => {
    const DAY = 864e5, N = 37.5, now = new Date(), s0 = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - ((now.getUTCDay() + 6) % 7));
    const f = (d) => `${MONTHS[new Date(d).getUTCMonth()].slice(0, 3)} ${new Date(d).getUTCDate()}`, r = (x) => Math.round(x * 100) / 100;
    const weeks = [0, 1, 2, 3, 4].map((k) => { const a = s0 + 7 * k * DAY, b = a + 6 * DAY; return { l: r(700 * k / N), w: r(700 / N), s: k < 2 ? ["This week", "Next week"][k] : f(a), t: k < 2 ? ["This week", "Next week"][k] : f(a) + " to " + (new Date(a).getUTCMonth() === new Date(b).getUTCMonth() ? new Date(b).getUTCDate() : f(b)) }; });
    weeks.push({ l: r(3500 / N), w: r(100 - 3500 / N), s: f(s0 + 35 * DAY).slice(0, 3), t: f(s0 + 35 * DAY).slice(0, 3) });
    const rows = live(arr).filter((x) => x.line && x.pic).map((x) => {
      const open = x.opens && new Date(x.opens) > now, a = open ? r(Math.max(0, (new Date(x.opens) - s0) / DAY / N * 100)) : 0;
      const e = Math.min(35.2, (new Date(x.ends) - s0) / DAY) / N * 100;
      return { ...x, a, w: r(Math.max(4, e - a)), day: f(x.ends), openDay: open ? f(x.opens) : "" };
    });
    // phones: banners grouped by the week they end in; wk is set on the first banner of each week
    let last = "";
    for (const x of rows) { const k = Math.min(5, Math.floor((new Date(x.ends) - s0) / DAY / 7)), t = k < 2 ? ["Ends this week", "Ends next week"][k] : "Ends " + (k === 5 ? "later" : weeks[k].t); x.wk = t === last ? "" : t; last = t; }
    return { weeks, rows };
  });
  // The first n items not shown elsewhere on the page yet; older repeats only if there are not enough
  eleventyConfig.addFilter("freshFirst", (arr, shown, n) => { const u = new Set((shown || []).map((x) => x.url)); const l = arr || []; return [...l.filter((x) => !u.has(x.url)), ...l.filter((x) => u.has(x.url))].slice(0, n); });
  eleventyConfig.addFilter("cat", (x, y) => [...(x || []), ...(y || [])]);
  eleventyConfig.addFilter("gameDesc", (d, name) => { if (d.length >= 110) return d; for (const x of [` The latest ${name} news, codes, guides and patch notes in one place.`, ` The latest ${name} news, codes and guides.`, " News, codes and guides on MaxCrit."]) if ((d + x).length <= 160) return d + x; return d; });
  // Meta description from longer text: whole sentences up to 160 characters, never a cut word or an ellipsis (2026-12-12)
  eleventyConfig.addFilter("sentences160", (t) => { const ss = String(t || "").replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]+(\s|$)/g) || [String(t)]; let out = ""; for (const x of ss) { if ((out + x).trim().length > 160) break; out += x; } out = out.trim(); if (out) return out; const w = String(t).slice(0, 158); return w.slice(0, w.lastIndexOf(" ")).replace(/[,;:]$/, "") + "."; });
  // the first n games that have at least two codes (the "More codes" row on the homepage)
  eleventyConfig.addFilter("biggest", (list, n, min = 2) => list.filter((b) => b.codes.length >= min).slice(0, n));
  eleventyConfig.addFilter("codeBook", (pages, games, extra, rank) => codeBook(pages, games, extra, rank));
  eleventyConfig.addFilter("onePerGame", (arr) => { const g = new Set(); return (arr || []).filter((x) => { const t = (x.data.titles || [])[0]; if (!t || g.has(t)) return false; g.add(t); return true; }); });
  // "New guides" on the homepage: by first publication, at most two per game and never side by side
  eleventyConfig.addFilter("newGuides", (arr, n) => { const c = {}; return [...(arr || [])].sort((x, y) => new Date(y.data.published_at) - new Date(x.data.published_at)).filter((x) => { const t = (x.data.titles || [])[0] || x.url; c[t] = (c[t] || 0) + 1; return c[t] < 3; }).reduce((o, x, i, l) => { if (i) return o; const q = [...l], k = (y) => (y.data.titles || [])[0] || y.url; while (q.length) { const last = o.slice(-2).map(k), j = q.findIndex((y) => !last.includes(k(y))); o.push(q.splice(j < 0 ? 0 : j, 1)[0]); } return o; }, []).slice(0, n); });
  // "Dec 29"
  eleventyConfig.addFilter("monthDay", (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }));
  // Section pages (Guides, Codes, Builds, Events), 2027-01-02
  // icon strips: games whose name our readers can read
  eleventyConfig.addFilter("latinNames", (arr, games) => (arr || []).filter((s) => !/[\u3000-\uffff]/.test(gname(s, games))));
  eleventyConfig.addFilter("newsOnly", (arr) => (arr || []).filter((n) => !n.data.hub_type));
  eleventyConfig.addFilter("hubOnly", (arr) => (arr || []).filter((n) => n.data.hub_type));
  // Guides: the newest ten, a board for every game with three guides or more, everything about emulators and phones, then the rest
  eleventyConfig.addFilter("guideBook", (arr, fresh) => {
    const k = (n) => { const t = n.data.titles || []; return t.length === 1 ? t[0] : ""; }, l = [...(arr || [])].sort((x, y) => new Date(shown(y.data)) - new Date(shown(x.data)));
    const setup = l.filter((n) => /emulator|bluestacks|mumu|gameloop|virtualization|-on-pc|google-play-games|apple-silicon|fps-drops|overheat|bypass-charging|multi-instance/.test(n.url));
    const used = new Set(setup.map((n) => n.url)), m = new Map();
    for (const n of l) if (k(n) && !used.has(n.url)) m.set(k(n), [...(m.get(k(n)) || []), n]);
    const games = [...m.entries()].filter(([, v]) => v.length > 2).map(([slug, items]) => ({ slug, items })).sort((a, b) => b.items.length - a.items.length || new Date(shown(b.items[0].data)) - new Date(shown(a.items[0].data)));
    for (const g of games) for (const n of g.items) used.add(n.url);
    for (const n of fresh || []) used.add(n.url);
    return { games, setup, rest: l.filter((n) => !used.has(n.url)).sort((a, b) => !k(b) - !k(a) || a.data.title.localeCompare(b.data.title)) };
  });
  // Codes that end within two weeks, one per game, first to end first
  eleventyConfig.addFilter("codesSoon", (book, n) => { const t = Date.now(); return book.games.flatMap((b) => { const c = b.codes.find((x) => x.until && new Date(x.until) - (x.ends ? 0 : 432e5) > t); return c && new Date(c.until) - t < 14 * 864e5 ? [{ ...c, game: b.game }] : []; }).sort((a, b) => (a.until < b.until ? -1 : 1)).slice(0, n); });
  // Deadlines: one group per day for the next seven days (UTC), then the rest
  eleventyConfig.addFilter("eventDays", (arr) => {
    const W = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], now = new Date(), days = [], l = live(arr), first = new Set();
    const list = l.filter((t) => { const key = t.game + t.ends; return !first.has(key) && first.add(key); });
    for (let i = 0; i < 7; i++) { const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + i)), key = d.toISOString().slice(0, 10); days.push({ key, weekday: i === 0 ? "Today" : i === 1 ? "Tomorrow" : W[d.getUTCDay()], short: W[d.getUTCDay()].slice(0, 3), day: d.getUTCDate(), date: MONTHS[d.getUTCMonth()].slice(0, 3) + " " + d.getUTCDate(), items: list.filter((t) => new Date(t.ends).toISOString().slice(0, 10) === key) }); }
    return { days, later: list.filter((t) => new Date(t.ends).toISOString().slice(0, 10) > days[6].key) };
  });
  // Events page lead: the first free reward that still runs for most of a day and has a page of its own
  eleventyConfig.addFilter("eventLead", (arr) => { const l = live(arr).filter((t) => Date.parse(t.ends) - Date.now() > 20 * 36e5); return l.find((t) => t.loot && !/code|coupon/i.test(t.label) && t.url.startsWith("/news/")) || l[0]; });
  // Character picture on a 3:4 tile, from buildArt.yml: size and place of the cover inside the tile, never with a gap at an edge
  eleventyConfig.addFilter("artBox", (a) => {
    const [x, y, h] = String((a && a.f) || "50 50 100").split(" ").map((v) => v / 100), w = ((a && a.ar) || 16 / 9) * (4 / 3) / h, H = 1 / h, c = (v, lo) => Math.min(0, Math.max(lo, v)), r = (v) => Math.round(v * 1000) / 10;
    return { css: `width:${r(w)}%;height:${r(H)}%;left:${r(c(0.5 - x * w, 1 - w))}%;top:${r(c(0.5 - y * H, 1 - H))}%`, k: w };
  });
  eleventyConfig.addFilter("byUpdated", (arr) => [...(arr || [])].sort((x, y) => new Date(shown(y.data)) - new Date(shown(x.data))));
  // Lead slider: the newest five items that have a real image
  eleventyConfig.addFilter("featured", (arr) => (arr || []).filter((x) => x.data.image).slice(0, 5));
  eleventyConfig.addFilter("find", (arr, key, val) => (arr || []).find((x) => x[key] === val) || {});
  eleventyConfig.addFilter("jsonify", (v) => JSON.stringify(v));
  eleventyConfig.addFilter("wordcount", (html) => String(html || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length);
  eleventyConfig.addFilter("anchors", (html) => String(html || "").replace(/<h([23])>(.*?)<\/h\1>/g, (m, l, t) => `<h${l} id="${slugify(t)}">${t}</h${l}>`));
  eleventyConfig.addFilter("toc", (html) => [...String(html || "").matchAll(/<h2>(.*?)<\/h2>/g)].map((m) => ({ id: slugify(m[1]), text: m[1].replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&") })));

  // An article only goes live with a real image: anything without one stays a draft.
  eleventyConfig.addPreprocessor("no-image-no-publish", "md", (data) => {
    const inp = (data.page && data.page.inputPath) || "";
    if (/src\/content\/(news|hub)\//.test(inp) && !data.image) return false;
  });

  // Ties (same timestamp, common in batches) are broken by URL so the order never depends on file-system order (2026-11-26).
  const tie = (a, b) => (a.url < b.url ? -1 : a.url > b.url ? 1 : 0);
  const newest = (a, b) => (new Date(shown(b.data)) - new Date(shown(a.data))) || tie(a, b);
  eleventyConfig.addCollection("news", (api) => api.getFilteredByGlob("src/content/news/*.md").sort((a, b) => (new Date(b.data.published_at) - new Date(a.data.published_at)) || tie(a, b)));
  eleventyConfig.addCollection("hub", (api) => api.getFilteredByGlob("src/content/hub/*.md").sort(newest));
  eleventyConfig.addCollection("everything", (api) => api.getFilteredByGlob("src/content/{news,hub}/*.md").sort(newest));
  // Feeds, homepage, genre and platform pages leave out redeem-code and live-event pages, so dozens of schedule pages do not bury the news (2026-11-24)
  eleventyConfig.addCollection("stories", (api) => api.getFilteredByGlob("src/content/{news,hub}/*.md").filter((n) => !["codes", "events"].includes(n.data.hub_type)).sort(newest));

  // Character builds directory (2026-11-25): everything comes from each build's own front matter, no separate dataset.
  const isBuild = (n) => n.data.hub_type === "builds";
  eleventyConfig.addFilter("buildGames", (arr, games) => {
    const m = new Map();
    for (const n of (arr || []).filter(isBuild)) { const s = (n.data.titles || [])[0]; if (!s) continue; if (!m.has(s)) m.set(s, { slug: s, name: (games && games[s] && games[s].name) || s, count: 0 }); m.get(s).count++; }
    return [...m.values()].sort((a, b) => a.name.localeCompare(b.name));
  });
  eleventyConfig.addFilter("byCharacter", (arr) => [...(arr || [])].sort((a, b) => String(a.data.character || a.data.title).localeCompare(String(b.data.character || b.data.title))));
  // On an active banner at build time; the page script also hides cards whose banner ended since the last build.
  eleventyConfig.addFilter("onBanner", (arr) => (arr || []).filter((n) => n.data.banner_ends && new Date(n.data.banner_ends) > new Date()).sort((a, b) => new Date(a.data.banner_ends) - new Date(b.data.banner_ends)));
  // A game gets its own indexable build hub only once there are builds for 2+ games and at least BUILD_HUB_MIN for that game, so no hub duplicates the main directory.
  eleventyConfig.addFilter("isFuture", (d) => !!d && new Date(d) > new Date());
  const BUILD_HUB_MIN = 5;
  // Listing pagination (2026-12-13): long listings show PER_PAGE items; pages 2+ come from this collection
  const PER_PAGE = 29; // the lead story fills four places of the grid, so 29 stories make full rows
  eleventyConfig.addFilter("pageCount", (arr) => Math.max(1, Math.ceil((arr || []).length / PER_PAGE)));
  eleventyConfig.addFilter("firstPage", (arr) => (arr || []).slice(0, PER_PAGE));
  eleventyConfig.addCollection("listMore", (api) => {
    const every = api.getFilteredByGlob("src/content/{news,hub}/*.md").sort(newest);
    const hub = api.getFilteredByGlob("src/content/hub/*.md").sort(newest);
    const g = (every[0] || {}).data || {};
    const out = [];
    const add = (base, kicker, heading, desc, items, skipGenre = "", art = "") => {
      const count = Math.ceil(items.length / PER_PAGE);
      for (let n = 2; n <= count; n++) out.push({ base, kicker, heading, desc, skipGenre, art, n, count, items: items.slice((n - 1) * PER_PAGE, n * PER_PAGE) });
    };
    add("/hub", "Player Hub", "Player Hub", "Patch trackers and guides that stay current, so you can check what is true in the game right now. Each page shows when it was last checked.", hub);
    for (const h of g.hubTypes || []) if (!["builds", "guides", "codes", "events"].includes(h.slug)) add(`/hub/${h.slug}`, "Player Hub", h.name, h.desc, hub.filter((n) => n.data.hub_type === h.slug).sort((x, y) => new Date(shown(y.data)) - new Date(shown(x.data))));
    for (const x of g.genreNav || []) add(`/genre/${x.slug}`, "Genre", x.name, x.desc, every.filter((n) => (n.data.genres || []).includes(x.slug)), x.slug, x.art || "");
    for (const x of g.platformNav || []) add(`/platform/${x.slug}`, "Platform", x.name, x.desc, every.filter((n) => (n.data.platforms || []).includes(x.slug)));
    for (const x of g.topicNav || []) add(`/${x.slug}`, "Section", x.name, x.desc, every.filter((n) => (n.data.topics || []).includes(x.slug)));
    return out;
  });
  eleventyConfig.addCollection("newsArchive", (api) => newsMonths(api.getFilteredByGlob("src/content/news/*.md").filter((n) => n.data.image).sort(newest)));
  eleventyConfig.addCollection("buildGameHubs", (api) => {
    const all = api.getFilteredByGlob("src/content/hub/*.md").filter((n) => isBuild(n) && n.data.image);
    const m = new Map();
    for (const n of all) { const s = (n.data.titles || [])[0]; if (s) m.set(s, (m.get(s) || 0) + 1); }
    if (m.size < 2) return [];
    return [...m.entries()].filter(([, c]) => c >= BUILD_HUB_MIN).map(([slug]) => slug).sort();
  });

  // Homepage selection (2026-11-25): news surfaces show only news; the carousel picks important news
  // (full articles before shorts) and spreads it across games and genres instead of taking the newest 4.
  eleventyConfig.addFilter("fullNews", (arr) => (arr || []).filter((n) => n.data.type !== "short"));
  // Features (type: feature) get their own homepage block and archive. A feature from the last 3 days takes hero slide 2; slide 1 is always the newest article (Daniel, 2026-12-02; was slide 1 for 7 days).
  eleventyConfig.addFilter("features", (arr) => (arr || []).filter((x) => x.data.type === "feature"));
  // "Today in mobile games": the top story, then a feature (a second news story if the last feature is over three weeks old).
  // The top story is picked by hand: "top: <UTC time of the pick>" in the front matter counts for 24 hours, the latest pick wins. Without a pick it is the newest story, labelled "Just in".
  const isTop = (x) => x.data.top && Date.now() - new Date(x.data.top) < 864e5;
  eleventyConfig.addFilter("heroSlots", (arr) => {
    const p = (arr || []).filter((x) => x.data.image && x.data.type !== "short"), hw = (x) => (x.data.genres || []).includes("hardware"), ft = (x) => x.data.type === "feature", game = (x) => (x.data.titles || [])[0] || x.url;
    const f = p.find((x) => ft(x) && !hw(x) && Date.now() - new Date(x.data.published_at) < 21 * 864e5);
    const plain = p.filter((x) => !ft(x) && !hw(x)), other = (x) => !f || game(x) !== game(f);
    const picked = [...plain].filter((x) => isTop(x) && other(x)).sort((a, b) => new Date(b.data.top) - new Date(a.data.top))[0], lead = picked || plain.find(other);
    return [lead, f || plain.find((x) => x !== lead && game(x) !== game(lead))].filter(Boolean);
  });
  eleventyConfig.addFilter("thisYear", () => new Date().getUTCFullYear());
  eleventyConfig.addFilter("zoomAt", (z) => String(z).split(" ").slice(1).join(" "));
  eleventyConfig.addFilter("slotName", (x, i) => i === 0 ? (isTop(x) ? "Top news" : "Just in") : x.data.type === "feature" ? "Feature" : "More news");
  eleventyConfig.addFilter("diverseFeatured", (arr, n = 4, pool = 40) => {
    const c = (arr || []).filter((x) => x.data.image).slice(0, pool);
    const out = [], games = new Set(), genres = new Set();
    const key = (x) => [((x.data.titles || [])[0] || x.url), ((x.data.genres || [])[0] || "none")];
    const fresh = c.find((x) => x.data.type === "feature" && Date.now() - new Date(x.data.published_at) < 3 * 864e5);
    const passes = [
      (x) => x.data.type !== "short" && !games.has(key(x)[0]) && !genres.has(key(x)[1]),
      (x) => x.data.type !== "short" && !games.has(key(x)[0]),
      (x) => !games.has(key(x)[0]) && !genres.has(key(x)[1]),
      (x) => !games.has(key(x)[0]),
      () => true,
    ];
    for (const ok of passes) for (const x of c) { if (out.length >= n) break; if (!out.includes(x) && ok(x)) { out.push(x); const [g, ge] = key(x); games.add(g); genres.add(ge); } }
    if (fresh && out.indexOf(fresh) !== 1) {
      const rest = out.filter((x) => x !== fresh);
      return [rest[0], fresh, ...rest.slice(1)].filter(Boolean).slice(0, n);
    }
    return out;
  });
  eleventyConfig.addFilter("guidesBuilds", (arr) => (arr || []).filter((x) => ["builds", "guides"].includes(x.data.hub_type)));

  // Real pixel size of a local JPEG/PNG for og:image:width/height (Facebook uses the declared size).
  const _dims = new Map();
  eleventyConfig.addFilter("imgDims", (src) => {
    if (_dims.has(src)) return _dims.get(src);
    let out = [1200, 630];
    try {
      const b = fs.readFileSync(path.join("src", src));
      if (b[0] === 0x89 && b[1] === 0x50) out = [b.readUInt32BE(16), b.readUInt32BE(20)];
      else { let i = 2; while (i < b.length) { if (b[i] !== 0xff) break; const m = b[i + 1], len = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) { out = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; break; } i += 2 + len; } }
    } catch (e) {}
    _dims.set(src, out); return out;
  });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}

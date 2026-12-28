// Every working code on one page (/hub/codes). Reads the tables of the codes articles, so each code is written once, in its article;
// codes.yml only adds exact end times and games without a codes article. Rows and tables marked expired, disputed or past their date are left out.
const MON = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const HEAD_OUT = /expired|retired|older|past|no longer|may no longer/i, ROW_OUT = /\(passed\)|has passed|expired|disputed|previously reported|\bended\b/i;
const plain = (t) => String(t || "").replace(/`|\*\*|<[^>]+>/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").trim();
// "Jan 13, 2027, 14:59" / "Dec 31, 23:59 UTC+8" / "December 31, 2027" -> UTC ISO; a date without a time counts until the end of that day in the last time zone
export function endOf(text, ref) {
  const m = text.match(/\b([A-Z][a-z]{2,8})\.? (\d{1,2})(?:,? (20\d\d))?/); if (!m) return null;
  const mo = MON.indexOf(m[1].slice(0, 3).toLowerCase()); if (mo < 0) return null;
  let y = +m[3] || ref.getUTCFullYear(); if (!m[3] && mo < ref.getUTCMonth() - 6) y++;
  const u = text.match(/\((\d{1,2}):(\d\d) UTC\)/) || text.match(/\b(\d{1,2}):(\d\d)\b/);
  if (!u) return { iso: new Date(Date.UTC(y, mo, +m[2] + 1, 12)).toISOString(), day: true };
  const z = /\(\d{1,2}:\d\d UTC\)/.test(text) ? 0 : +((text.match(/UTC([+-]\d{1,2})/) || [])[1] || 0);
  return { iso: new Date(Date.UTC(y, mo, +m[2], +u[1] - z, +u[2])).toISOString(), day: false };
}
export const PER = 8, ROWS = 4; // games on one page of the list, codes shown before "Show all"
export function codeBook(pages, games, extra, rank, now = new Date()) {
  const by = new Map(), short = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", ...(new Date(d) - now > 120 * 864e5 ? { year: "numeric" } : {}), timeZone: "UTC" });
  for (const p of pages) {
    const g = (p.data.titles || [])[0]; if (!g || !games[g]) continue;
    const lines = (p.rawInput || p.template?.frontMatter?.content || "").split("\n"), codes = [], checked = new Date(p.data.updated_at || p.data.published_at);
    let head = "";
    for (let i = 0; i < lines.length; i++) {
      if (/^#+ /.test(lines[i])) head = lines[i];
      if (!lines[i].startsWith("|") || !/^\|[\s:|-]+\|\s*$/.test(lines[i + 1] || "") || HEAD_OUT.test(head)) continue;
      const cols = lines[i].split("|").slice(1, -1).map((c) => c.trim());
      if (!/^code/i.test(cols[0])) continue;
      const ri = cols.findIndex((c) => /reward|champion/i.test(c)), ei = cols.findIndex((c, k) => k && /expir|until|status|availab|end/i.test(c));
      for (i += 2; i < lines.length && lines[i].startsWith("|"); i++) {
        const c = lines[i].split("|").slice(1, -1).map((x) => x.trim()), code = (c[0].match(/`([^`]+)`/) || [])[1];
        if (!code || ROW_OUT.test(c.slice(1).join(" "))) continue;
        const e = ei > 0 ? endOf(c[ei], checked) : null; if (e && new Date(e.iso) < now) continue;
        let r = ri > 0 ? plain(c[ri]).replace(/\s*\((?:reported|tracker[- ]report(?:ed)?|kingshot\.net)\)/gi, "") : ""; if (/^not listed|see below|unconfirmed|vary across/i.test(r) || !r) r = "Reward not listed";
        codes.push({ code, reward: r, ends: e && !e.day ? e.iso : "", until: e ? e.iso : "", label: e ? "Until " + short(e.day ? new Date(new Date(e.iso) - 864e5) : e.iso) : "No end date" });
      }
    }
    by.set(g, { game: g, name: games[g].name, url: p.url, checked: checked.toISOString(), codes });
  }
  for (const x of extra || []) {
    if (new Date(x.ends) < now || !games[x.game]) continue;
    const b = by.get(x.game) || { game: x.game, name: games[x.game].name, url: "/games/" + x.game + ".html", checked: "", codes: [] }; by.set(x.game, b);
    const o = b.codes.find((c) => c.code.toLowerCase() === x.code.toLowerCase()), l = "Until " + short(x.ends);
    if (o) Object.assign(o, { ends: x.ends, until: x.ends, label: l, reward: o.reward === "Reward not listed" ? x.reward : o.reward }); else b.codes.push({ code: x.code, reward: x.reward, ends: x.ends, until: x.ends, label: l });
  }
  const list = [...by.values()], pos = new Map((rank || []).map((r, i) => [r.slug, i]));
  // most covered games first; inside a game the codes that end first
  list.forEach((b) => b.codes.sort((a, c) => (a.until || "9") < (c.until || "9") ? -1 : (a.until || "9") > (c.until || "9") ? 1 : 0));
  list.sort((a, b) => (pos.get(a.game) ?? 999) - (pos.get(b.game) ?? 999));
  const on = list.filter((b) => b.codes.length), h = [0, 0];
  // two columns of similar height that still read top to bottom by popularity; on phones "order" puts them back in one list
  on.forEach((b, i) => { if (i % PER === 0) h.fill(0); b.page = Math.floor(i / PER) + 1; b.order = i; b.col = h[0] <= h[1] ? 0 : 1; h[b.col] += 3 + Math.min(b.codes.length, ROWS) + (b.codes.length > ROWS ? 1 : 0); b.day = b.checked ? short(b.checked) : ""; });
  return { games: on, pages: Math.ceil(on.length / PER), rows: ROWS, idle: list.filter((b) => !b.codes.length), total: on.reduce((n, b) => n + b.codes.length, 0) };
}

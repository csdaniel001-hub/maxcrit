// Article tables drawn by what they say: dates on a timeline, balance changes grouped by character,
// milestones as a ladder, codes as tickets, everything else as open rows. The words never change (2026-12-29).
const MON = "January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec";
const D = `(${MON})\\.? (\\d{1,2})(?:, (\\d{4}))?(?:,? (?:at )?\\d{1,2}:\\d{2}(?: UTC)?)?`;
const RANGE = new RegExp(`^${D} (?:to|–|-) ${D}$`), ONE = new RegExp(`^${D}$`);
const ISO = /^(\d{4})-(\d\d)-(\d\d)(?: (\d{1,2}:\d{2}))?$/;
const FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const one = (x) => { const i = x.match(ISO); if (i) return [FULL[i[2] - 1], String(+i[3]), i[1]]; const m = x.match(ONE); return m && m.slice(1, 4); };
const nice = (x) => { const i = txt(x).match(ISO); return i ? `${FULL[i[2] - 1]} ${+i[3]}${i[4] ? `, ${i[4]}` : ""}` : x; };
const MI = (m) => ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"].indexOf(m.slice(0, 3).toLowerCase());
const CODE = /^(redeem |active |new |cd[- ]?key|coupon )*(codes?|cd[- ]?keys?|coupons?)$/i;
const V = "[+\\-−]?\\d[\\d.,]*\\s?(?:%|s|x)?";
const CHG = new RegExp(`^((?:[^,;]*\\s)?)(${V})\\s(?:to|→)\\s(${V})( [a-z]+)?(?:\\s\\(([^)]*)\\))?$`);
const txt = (h) => h.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim();
const num = (s) => (/^\d[\d,]*(\.\d+)?$/.test(s) ? parseFloat(s.replace(/,/g, "")) : NaN);
const day = (m, d, y) => Date.UTC(y, MI(m), d) / 864e5;

export function view(head, body, art) {
  const th = [...head.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((x) => x[1].trim());
  const rows = [...body.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((r) => [...r[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((x) => x[1].trim()));
  if (!rows.length || rows.some((r) => r.length !== th.length) || th.length < 2) return null;
  const T = rows.map((r) => r.map(txt)), H = th.map(txt), cols = H.map((_, i) => T.map((r) => r[i]));
  const cell = (c, h, cls = "") => (txt(c) ? `<span role="cell" class="tv-c ${cls}"${h ? ` data-h="${h.replace(/"/g, "&quot;")}"` : ""}>${c}</span>` : `<span role="cell" class="tv-c tv-e"></span>`);
  const wrap = (k, inner, st = "") => `<div role="table" class="tv tv-${k}"${st}>${inner}</div>`;
  const headRow = `<div role="row" class="tv-h">${th.map((h) => `<span role="columnheader">${h}</span>`).join("")}</div>`;
  const hid = headRow.replace("tv-h", "tv-h tv-sr"), named = H.some(Boolean);

  // characters we hold official art for: portrait, name, facts
  const face = (x) => art && art.art.find((a) => x === a.name || x.startsWith(a.name + " ("));
  const ac = art ? cols.findIndex((c) => c.length > 1 && c.every(face)) : -1;
  if (ac >= 0) return wrap("pic", hid + rows.map((r, i) => {
    const a = face(T[i][ac]);
    return `<div role="row" class="tv-r"><img src="/assets/img/portraits/${a.img}.webp" alt="${a.name}" width="312" height="416" loading="lazy"><span class="tv-b"><span role="cell" class="tv-k">${r[ac].replace(/ \(([^)]*)\)$/, "")}</span>${(r[ac].match(/ \(([^)]*)\)$/) || []).slice(1).map((x) => cell(x[0].toUpperCase() + x.slice(1), "")).join("")}${r.map((c, k) => (k === ac ? "" : cell(c, H[k]))).join("")}</span></div>`;
  }).join("")) + `<p class="tv-cr">Character art: ${art.credit}</p>`;

  if (CODE.test(H[0])) return wrap("codes", hid + rows.map((r) => `<div role="row" class="tv-r"><span role="cell" class="tv-k">${r[0]}</span><span class="tv-b">${r.slice(1).map((c, i) => cell(c, i ? H[i + 1] : "")).join("")}</span></div>`).join(""));

  // date ranges: one shared scale, a bar per row
  let from = [], to = [], used = [];
  const rc = cols.findIndex((c) => c.every((x) => RANGE.test(x)));
  const s = H.findIndex((h) => /^(starts?|opens?|from|begins)\b/i.test(h)), e = H.findIndex((h) => /^(ends?|closes?|until)\b/i.test(h));
  const parse = (a, b) => { let y1 = a[2] || (b[2] && MI(a[0]) > MI(b[0]) ? b[2] - 1 : b[2]) || 2026, y2 = b[2] || (MI(b[0]) < MI(a[0]) ? +y1 + 1 : y1); from.push(day(a[0], a[1], +y1)); to.push(day(b[0], b[1], +y2)); };
  if (rc >= 0) { cols[rc].forEach((x) => { const m = x.match(RANGE); parse(m.slice(1, 4), m.slice(4, 7)); }); used = [rc]; }
  else if (s >= 0 && e >= 0 && T.filter((r) => one(r[s]) && one(r[e])).length >= T.length * 0.6) { T.forEach((r) => { const a = one(r[s]), b = one(r[e]); if (a && b) parse(a, b); else { from.push(NaN); to.push(NaN); } }); used = [s, e]; }
  if (used.length && !used.includes(0) && rows.length > 1) {
    // rows without a year that open early in the year belong to the later one when the rest run from December
    const late = from.some((f) => new Date(f * 864e5).getUTCMonth() > 9);
    if (late) from.forEach((f, i) => { if (isNaN(f)) return; const d = new Date(f * 864e5); if (d.getUTCMonth() < 4 && !/\d{4}/.test(T[i].join(" ")) && d.getUTCFullYear() === 2026) { from[i] += 365; to[i] += 365; } });
    const a = Math.min(...from.filter((x) => !isNaN(x))), z = Math.max(...to.filter((x) => !isNaN(x))), span = z - a;
    if (span >= 10 && span < 200 && from.every((f, i) => isNaN(f) || to[i] >= f)) {
      const p = (x) => Math.round(((x - a) / span) * 1000) / 10;
      return wrap("dates", hid + rows.map((r, i) => {
        const rest = r.map((c, k) => (k && !used.includes(k) && T[i][k] !== "Dates only" ? cell(c, r.length - used.length > 2 ? H[k] : "") : "")).join("");
        const when = used.length > 1 ? (isNaN(from[i]) ? [r[used[0]], r[used[1]]].filter(txt).map(nice).join(" to ") : `${nice(r[used[0]])} to ${nice(r[used[1]])}`) : r[used[0]];
        return `<div role="row" class="tv-r"><span role="cell" class="tv-k">${r[0]}</span><span role="cell" class="tv-w${txt(when).length > 30 ? " tv-lw" : ""}">${when}</span>${rest ? `<span class="tv-b">${rest}</span>` : ""}${isNaN(from[i]) ? "" : `<i class="tv-t" aria-hidden="true"><i style="left:${Math.min(98, p(from[i]))}%;width:${Math.max(2, Math.round((p(to[i]) - p(from[i])) * 10) / 10)}%"></i></i>`}</div>`;
      }).join(""));
    }
  }

  // balance changes: rows for the same character sit together, old value next to the new one
  const isChg = H.slice(1).some((h) => /\bchanges?\b|changed|before|→/i.test(h));
  const rep = T.some((r, i) => i && r[0] === T[i - 1][0]);
  const ba = H.length === 4 && /^before$/i.test(H[2]) && /^after$/i.test(H[3]);
  if (isChg && (rep || ba || cols.some((c) => c.filter((x) => x.split(/;\s+/).every((y) => CHG.test(y))).length >= c.length / 2))) {
    const chg = (c) => { const m = txt(c) === c && c.match(CHG); return m ? `${m[1] ? `<span class="tv-l">${m[1].trim()}</span>` : ""}<span class="tv-v"><del>${m[2].trim()}</del> <ins>${m[3].trim()}${m[4] || ""}</ins>${m[5] ? ` <small>${m[5]}</small>` : ""}</span>` : null; };
    // several changes in one cell: a line each, but only if every part reads as a change
    const val = (c) => { const p = c.split(/;\s+/).map(chg); return p.every(Boolean) ? (p.length > 1 ? p.map((x) => `<span class="tv-m">${x}</span>`).join("") : p[0]) : null; };
    let out = "", last = null;
    rows.forEach((r, i) => {
      if (T[i][0] !== last) { out += `${last === null ? "" : "</div>"}<div class="tv-g"><b class="tv-k" role="rowheader">${r[0]}</b>`; last = T[i][0]; }
      const inner = ba ? `<span class="tv-l">${r[1]}</span><span class="tv-v"><del>${r[2]}</del> <ins>${r[3]}</ins></span>`
        : r.length === 2 ? val(r[1]) || `<span class="tv-l">${r[1]}</span>`
        : r.length === 3 ? `<span class="tv-l">${r[1]}</span>${val(r[2]) || (!/\d/.test(T[i][2]) || T[i][2].length > 22 ? `<span class="tv-x">${r[2]}</span>` : `<span class="tv-v"><ins>${r[2]}</ins></span>`)}` : r.slice(1).map((c, k) => cell(c, H[k + 1])).join("");
      out += `<div role="row" class="tv-r">${inner}</div>`;
    });
    return wrap("chg", hid + out + "</div>");
  }

  // milestones: a column of rising numbers leads
  const nc = cols.findIndex((c) => c.length > 2 && c.every((x, i) => !isNaN(num(x)) && (!i || num(x) > num(c[i - 1]))));
  if (nc >= 0 && nc < 2 && num(cols[nc][cols[nc].length - 1]) >= 50) {
    const o = H.map((_, i) => i).filter((i) => i !== nc);
    return wrap("steps", `<div role="row" class="tv-r tv-n"><span role="columnheader">${th[nc]}</span><span role="columnheader">${th[o[0]]}</span></div>` + rows.map((r) => `<div role="row" class="tv-r"><span role="cell" class="tv-k">${r[nc]}</span><span class="tv-b">${o.map((i, k) => cell(r[i], k ? H[i] : "")).join("")}</span></div>`).join(""));
  }

  if (th.length === 2) return wrap("pairs", (named ? headRow : "") + rows.map((r) => `<div role="row" class="tv-r"><span role="cell" class="tv-k">${r[0]}</span>${cell(r[1], "")}</div>`).join(""));
  const w = H.map((h, i) => Math.min(34, Math.max(9, h.length, ...cols[i].map((x) => x.length)))).map((x, i) => `minmax(${i ? 0 : "min-content"},${x}fr)`).join(" ");
  return wrap("grid", headRow + rows.map((r) => `<div role="row" class="tv-r"><span role="cell" class="tv-k">${r[0]}</span>${r.slice(1).map((c, i) => cell(c, H[i + 1])).join("")}</div>`).join(""), ` style="--w:${w}"`);
}

export function tableViews(html, art) {
  return html.replace(/<table>\s*<thead>([\s\S]*?)<\/thead>\s*<tbody>([\s\S]*?)<\/tbody>\s*<\/table>/g, (m, h, b) => view(h, b, art) || m);
}

// Headline capitals (Daniel, 2026-12-30): every article title and search title is shown in title case.
// Authors can keep writing titles normally; the build raises first letters and never lowers one, so names stay as written.
const SMALL = new Set("a an the and but or nor for as at by in of on to via vs x".split(" "));
// names their owners write in small letters
const LOWER = new Set(["hololive"]);
const up = (w) => w.replace(/\p{L}/u, (c) => c.toUpperCase());
// "iPhone", "mo.co", "10KB", "v9.4" and anything that already holds a capital is left exactly as written
const word = (w, edge) => {
  if (/\p{Lu}/u.test(w) || /\p{L}\.\p{L}/u.test(w) || /^\W*\d[\p{L}\d]*\W*$/u.test(w) || /^\W*v\d/u.test(w)) return w;
  const bare = w.replace(/['’]s\b/u, "").replace(/[^\p{L}]/gu, "").toLowerCase();
  if (!bare || LOWER.has(bare)) return w;
  return SMALL.has(bare) && !edge ? w : up(w);
};
export default function headline(s) {
  if (typeof s !== "string" || !s) return s;
  const parts = s.split(/(\s+)/);
  const idx = parts.map((p, i) => (/[\p{L}\d]/u.test(p) ? i : -1)).filter((i) => i >= 0);
  const first = idx[0], last = idx[idx.length - 1];
  return parts.map((p, i) => {
    if (!/\p{L}/u.test(p)) return p;
    const prev = parts.slice(0, i).join("").trimEnd();
    const edge = i === first || i === last || /[:?!.]["'”’)]?$/.test(prev);
    return p.split(/(-)/).map((q, j, a) => (q === "-" ? q : word(q, edge && (j === 0 || i === last) || (j === a.length - 1 && a.length > 1 && !SMALL.has(q.toLowerCase()))))).join("");
  }).join("");
}

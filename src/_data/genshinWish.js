// Prototype view model for the Genshin wish database (built from Mira's verified-notice archive + official HoYoLAB wiki metadata).
import { readFileSync, existsSync } from 'node:fs';
import { summarizeHistory } from '../assets/js/genshin-wish-archive.js';
const H = JSON.parse(readFileSync(new URL('./genshinWishHistory.json', import.meta.url), 'utf8'));
const M = JSON.parse(readFileSync(new URL('./genshinMeta.json', import.meta.url), 'utf8'));
const OFF = { asia: 8, europe: 1, america: -5 };
const inst = (local, off) => Date.parse(local + 'Z') - off * 3600e3;
const img = (dir, slug) => Boolean(slug) && existsSync(new URL(`../assets/img/genshin/${dir}/${slug}.webp`, import.meta.url));
const ch = (n) => { const c = { name: n, ...(M.characters[n] || { slug: '', element: null }) }; return { ...c, art: img('s', c.slug) }; };
const wp = (n) => { const w = { name: n, ...(M.weapons[n.replace('’', "'")] || M.weapons[n] || { slug: '' }) }; return { ...w, icon: img('w', w.slug) }; };
const phases = H.phases.slice().reverse().map((p) => ({
  ...p,
  short: p.version.replace('Luna ', 'L'),
  startLocal: p.start_date + (p.start_type === 'server' ? 'T18:00:00' : 'T11:00:00'),
  pools: p.pools.map((x) => ({ ...x, chars: x.characters.map(ch), weps: x.weapons.map(wp), others: x.other_characters.concat(x.other_weapons) })),
}));
const now = Date.now();
const cur = phases[phases.length - 1];
let reruns = summarizeHistory(H).map((r) => {
  const last = r.last_limited;
  const live = last && now < inst(last.end_local, OFF.america);
  const days = last && !live ? Math.floor((now - inst(last.end_local, OFF.asia)) / 864e5) : null;
  const runs = H.phases.flatMap((p) => p.pools.filter((x) => x.kind === 'character' && x.characters.includes(r.name)).map(() => p.version + ' P' + p.phase));
  const specialNow = r.last_special && now < inst(r.last_special.end_local, OFF.america) && r.last_special.end_local === cur.end_local;
  return { ...r, ...ch(r.name), live, days, runs, specialNow };
});
const specialOnly = reruns.filter((r) => r.limited_count === 0);
reruns.splice(0, reruns.length, ...reruns.filter((r) => r.limited_count > 0));
const maxDays = Math.max(...reruns.map((r) => r.days || 0));
reruns.sort((a, b) => (b.live - a.live) || ((b.days ?? -1) - (a.days ?? -1)));
const elements = ['Pyro', 'Hydro', 'Anemo', 'Electro', 'Dendro', 'Cryo', 'Geo'].map((e) => ({ name: e, slug: e.toLowerCase() }));
export default { phases, cur, reruns, specialOnly, maxDays, elements, coverage: H.coverage_label, asOf: new Date(now).toISOString().slice(0, 10), next: { version: '7.3', phase: 2, reruns: [ch('Nicole'), ch('Varka')] } };

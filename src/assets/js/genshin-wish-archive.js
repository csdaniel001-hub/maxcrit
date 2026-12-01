/* MaxCrit Genshin wish archive. Historical dates are fixed account-server times;
 * the browser timezone is deliberately irrelevant. No predicted rerun dates. */
export const OFFSETS = Object.freeze({ asia: 8, europe: 1, america: -5 });
export function serverInstant(local, server) {
  if (!Object.hasOwn(OFFSETS, server) || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(local || '')) return NaN;
  const utc = Date.parse(local + 'Z');
  if (!Number.isFinite(utc) || new Date(utc).toISOString().slice(0,19) !== local) return NaN;
  return utc - OFFSETS[server] * 3600000;
}
export function daysSinceEnd(local, server, now = Date.now()) {
  const end = serverInstant(local, server);
  if (!Number.isFinite(end) || !Number.isFinite(now)) return null;
  return now < end ? null : Math.floor((now - end) / 86400000);
}
export function summarizeHistory(history) {
  const index = new Map();
  const get = name => {
    if (!index.has(name)) index.set(name, { name, limited_count: 0, special_count: 0, last_limited: null, last_special: null });
    return index.get(name);
  };
  const record = (name, ph, pool, key, counter) => {
    const row = get(name);
    row[counter]++;
    if (!row[key] || row[key].end_local < ph.end_local) {
      row[key] = { version: ph.version, phase: ph.phase, end_local: ph.end_local, end_label: ph.end_label, start_date: ph.start_date, start_type: ph.start_type, kind: pool.kind, source: ph.source };
    }
  };
  for (const ph of history.phases) for (const pool of ph.pools) {
    if (pool.kind === 'character') for (const name of new Set(pool.characters)) record(name, ph, pool, 'last_limited', 'limited_count');
    if (pool.kind === 'chronicled' || pool.kind === 'lightrace') for (const name of new Set(pool.characters)) record(name, ph, pool, 'last_special', 'special_count');
  }
  return [...index.values()].sort((a,b) => a.name.localeCompare(b.name, 'en'));
}
export function statusFor(record, server, now = Date.now()) {
  if (!record) return { text: 'No record in archive', days: null, rank: -1 };
  const end = serverInstant(record.end_local, server);
  if (!Number.isFinite(end)) return { text: 'Date unavailable', days: null, rank: -1 };
  if (now >= end) { const days = daysSinceEnd(record.end_local,server,now); return {text: `${days}d since close`,days,rank:2}; }
  if (record.start_type === 'update') {
    // Phase I begins after maintenance, not at a fixed server-local hour. On launch day
    // avoid claiming availability before the version update has finished.
    const day = Date.parse(record.start_date + 'T00:00:00Z');
    if (now < day) return { text: 'Scheduled', days:null,rank:0 };
    if (now < day + 86400000) return { text:'Update day',days:null,rank:0 };
  } else {
    const start = serverInstant(record.start_date + 'T18:00:00',server);
    if (now < start) return { text:'Scheduled',days:null,rank:0 };
  }
  return { text:'On banner', days:null, rank:1 };
}
const normalize = value => String(value ?? '').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim();
export function matchesArchive(row, query='', kind='all', version='all') {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return (kind === 'all' || kind === row.kind) && (version === 'all' || version === row.version) && terms.every(t=>normalize(row.text).includes(t));
}
function fromCell(cell) {
  return cell?.dataset.end ? {end_local:cell.dataset.end,start_date:cell.dataset.start,start_type:cell.dataset.startType} : null;
}
export function initArchive(root, clock = () => Date.now()) {
  if (!root || root.dataset.enhanced === 'true') return () => {};
  const find = (selector) => root.querySelector(selector);
  const all = selector=>[...root.querySelectorAll(selector)];
  const query=find('[data-history-query]'),kind=find('[data-history-kind]'),version=find('[data-history-version]');
  const list=find('[data-history-list]'), rows=all('[data-history-row]');
  const count=find('[data-history-count]'),more=find('[data-history-more]'),empty=find('[data-history-empty]');
  const rquery=find('[data-rerun-query]'), rsort=find('[data-rerun-sort]'), server=find('[data-rerun-server]');
  const reruns=all('[data-rerun-row]'), rlist=find('[data-rerun-list]'), rcount=find('[data-rerun-count]'), rempty=find('[data-rerun-empty]');
  if (![query,kind,version,list,count,more,empty,rquery,rsort,server,rlist,rcount,rempty].every(Boolean)) return () => {};
  root.dataset.enhanced='true';
  all('[data-history-controls]').forEach(e=>e.hidden=false);
  let limit=12;
  const archiveRows=rows.map(node=>({node,kind:node.dataset.kind,version:node.dataset.version,text:node.textContent}));
  function updateArchive(reset=false) {
    if(reset)limit=12;
    let matches=0;
    for (const row of archiveRows) {const hit=matchesArchive(row,query.value,kind.value,version.value);row.node.hidden=!hit || ++matches>limit;}
    count.textContent=`Showing ${Math.min(matches,limit)} of ${matches} recorded wishes`;
    more.hidden=matches<=limit;empty.hidden=matches!==0;
  }
  function updateReruns() {
    const now=clock(), s=server.value;
    const entries=reruns.map(node=>{
      const l=node.querySelector('[data-limited]'),p=node.querySelector('[data-special]');
      const a=statusFor(fromCell(l),s,now), b=statusFor(fromCell(p),s,now);
      if(l.dataset.end)l.querySelector('[data-elapsed]').textContent=a.text;
      if(p.dataset.end)p.querySelector('[data-elapsed]').textContent=b.text;
      return {node,name:node.dataset.character,limited:a,special:b};
    });
    const sortBy=rsort.value;
    entries.sort((a,b)=>{
      if(sortBy==='longest') {const d=(b.limited.days??-1)-(a.limited.days??-1);if(d)return d;}
      if(sortBy==='recent') {const ar=a.node.querySelector('[data-limited]').dataset.end||'',br=b.node.querySelector('[data-limited]').dataset.end||'';const d=br.localeCompare(ar);if(d)return d;}
      return a.name.localeCompare(b.name,'en');
    });
    let hits=0;
    for(const entry of entries){const hit=normalize(entry.name).includes(normalize(rquery.value));entry.node.hidden=!hit;if(hit)hits++;rlist.append(entry.node);}
    rcount.textContent=`${hits} recorded characters`;rempty.hidden=hits!==0;
  }
  const reset=()=>updateArchive(true),showMore=()=>{limit+=12;updateArchive();};
  query.addEventListener('input',reset);kind.addEventListener('change',reset);version.addEventListener('change',reset);more.addEventListener('click',showMore);
  rquery.addEventListener('input',updateReruns);rsort.addEventListener('change',updateReruns);server.addEventListener('change',updateReruns);
  updateArchive();updateReruns();
  const timer=setInterval(updateReruns,60000);
  const wake=()=>{if(!document.hidden)updateReruns();};document.addEventListener('visibilitychange',wake);
  return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',wake);query.removeEventListener('input',reset);kind.removeEventListener('change',reset);version.removeEventListener('change',reset);more.removeEventListener('click',showMore);rquery.removeEventListener('input',updateReruns);rsort.removeEventListener('change',updateReruns);server.removeEventListener('change',updateReruns);delete root.dataset.enhanced;};
}
if(typeof document!=='undefined'){
  const init=()=>document.querySelectorAll('[data-wish-archive]').forEach(root=>initArchive(root));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
}

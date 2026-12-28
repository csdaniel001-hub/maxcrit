// Genshin wish database v3: server-aware countdown and rerun days, sortable rerun table, history search and element highlight.
(() => {
  const root = document.querySelector('[data-gv]');
  if (!root) return;
  const DAY = 864e5;
  const inst = (local, off) => Date.parse(local + 'Z') - off * 3600e3;
  const btns = [...root.querySelectorAll('[data-gv-srv]')];
  const KEY = 'mc-gv-srv';
  let srv = btns[0];
  try { const v = localStorage.getItem(KEY); const b = btns.find((x) => x.dataset.gvSrv === v); if (b) srv = b; } catch (e) {}
  const rr = root.querySelector('[data-gv-rr] tbody');
  const rows = rr ? [...rr.rows] : [];

  function update() {
    const off = +srv.dataset.gvSrv, now = Date.now();
    const name = srv.dataset.n;
    btns.forEach((b) => b.setAttribute('aria-pressed', b === srv));
    root.querySelectorAll('[data-gv-srvname]').forEach((n) => (n.textContent = name));
    const left = root.querySelector('[data-gv-left]');
    const ms = inst(root.dataset.end, off) - now;
    if (left) {
      if (ms <= 0) left.textContent = 'Ended on this server';
      else {
        const d = Math.floor(ms / DAY), h = Math.floor((ms % DAY) / 36e5), m = Math.floor((ms % 36e5) / 6e4);
        left.textContent = d >= 1 ? `${d} day${d === 1 ? '' : 's'} ${h} h left` : `${h} h ${m} min left`;
      }
    }
    rows.forEach((r) => {
      const end = inst(r.dataset.end, off), live = now < end;
      const days = live ? -1 : Math.floor((now - end) / DAY);
      r.dataset.days = days;
      const st = r.querySelector('[data-gv-st]'), d = r.querySelector('[data-gv-d]');
      st.innerHTML = live ? '<span class="gv-on">On banner now</span>' : r.dataset.last;
      d.textContent = live ? '–' : days;
      d.classList.toggle('gv-long', days > 180);
    });
    sort(cur);
  }

  let cur = 'wait', open = rows.length <= 14;
  const more = root.querySelector('[data-gv-more]');
  if (more) { more.hidden = open; more.addEventListener('click', () => { open = true; more.remove(); sort(cur); }); }
  function sort(k) {
    cur = k;
    const by = {
      wait: (a, b) => b.dataset.days - a.dataset.days || a.dataset.name.localeCompare(b.dataset.name),
      runs: (a, b) => b.dataset.runs - a.dataset.runs || b.dataset.days - a.dataset.days,
      az: (a, b) => a.dataset.name.localeCompare(b.dataset.name),
    }[k];
    // live rows first when sorting by wait
    const live = k === 'wait' ? rows.filter((r) => r.dataset.days === '-1') : [];
    const rest = rows.filter((r) => !live.includes(r)).sort(by);
    const all = [...live, ...rest];
    all.forEach((r, i) => { rr.appendChild(r); r.hidden = !open && i >= 12; });
    root.querySelectorAll('[data-gv-sort]').forEach((b) => {
      const th = b.closest('th');
      th.setAttribute('aria-sort', b.dataset.gvSort === k ? (k === 'az' ? 'ascending' : 'descending') : 'none');
    });
  }
  root.querySelectorAll('[data-gv-sort]').forEach((b) => b.addEventListener('click', () => sort(b.dataset.gvSort)));
  btns.forEach((b) => b.addEventListener('click', () => { srv = b; try { localStorage.setItem(KEY, b.dataset.gvSrv); } catch (e) {} update(); }));

  // history: search and element highlight
  const tl = root.querySelector('[data-gv-tl]');
  const q = root.querySelector('[data-gv-q]');
  let el = '';
  function mark() {
    const t = (q.value || '').trim().toLowerCase();
    const on = !!(t || el);
    tl.classList.toggle('gv-filtering', on);
    let first = null;
    tl.querySelectorAll('[data-name]').forEach((n) => {
      const hit = on && (!t || n.dataset.name.includes(t)) && (!el || n.dataset.el === el);
      n.classList.toggle('gv-hit', hit);
      if (hit && !first) first = n;
    });
    if (first && t) (first.closest('.gh-col') || first).scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }
  q.addEventListener('input', mark);
  root.querySelectorAll('[data-gv-el]').forEach((b) => b.addEventListener('click', () => {
    el = el === b.dataset.gvEl ? '' : b.dataset.gvEl;
    root.querySelectorAll('[data-gv-el]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.gvEl === el));
    mark();
  }));

  update();
  setInterval(update, 60e3);
})();

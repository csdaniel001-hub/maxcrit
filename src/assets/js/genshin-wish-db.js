/* Genshin wish database (prototype): server countdown, ledger highlight, rerun sorting. Content is fully server-rendered. */
(function () {
  const root = document.querySelector('[data-gw]'); if (!root) return;
  // countdown
  const clock = root.querySelector('[data-gw-clock]'), left = root.querySelector('[data-gw-left]');
  let off = 8;
  const fmt = (ms) => { const m = Math.floor(ms / 6e4), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60); return ms <= 0 ? 'Ended' : `${d}d ${h}h ${m % 60}m`; };
  const tick = () => { const end = Date.parse(clock.dataset.end + 'Z') - off * 36e5; left.textContent = fmt(end - Date.now()); };
  clock.querySelectorAll('[data-srv]').forEach((b) => b.addEventListener('click', () => {
    clock.querySelectorAll('[data-srv]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); off = +b.dataset.off; tick(); days();
    const n = root.querySelector('[data-gw-srvname]'); if (n) n.textContent = 'the ' + b.textContent.split(' ·')[0] + ' server';
  }));
  const days = () => root.querySelectorAll('.gw-rrow[data-end]').forEach((r) => {
    const end = Date.parse(r.dataset.end + 'Z') - off * 36e5, live = Date.now() < end;
    const d = Math.max(0, Math.floor((Date.now() - end) / 864e5)), s = r.querySelector('[data-gw-d]'), st = r.querySelector('[data-gw-st]');
    r.dataset.live = live ? 1 : 0; r.dataset.days = live ? -1 : d; r.classList.toggle('gw-rrow-live', live);
    if (s) s.outerHTML = live ? '<em data-gw-d>Live</em>' : `<span data-gw-d>${d}</span>`;
    const sm = r.querySelector('.gw-days small'); if (sm) sm.hidden = live; else if (!live) r.querySelector('.gw-days').insertAdjacentHTML('beforeend', '<small>days</small>');
    if (st) st.textContent = live ? 'On banner now' : r.dataset.last;
  });
  tick(); days(); setInterval(tick, 30000);
  // ledger highlight
  const q = root.querySelector('[data-gw-q]'), els = root.querySelectorAll('[data-gw-el]'), track = root.querySelector('[data-gw-track]');
  let el = '';
  const paint = () => {
    const s = (q.value || '').trim().toLowerCase();
    const on = s || el;
    if (on) root.dataset.filter = '1'; else delete root.dataset.filter;
    track.querySelectorAll('.gw-av,.gw-wi,.gw-sp').forEach((n) => {
      const hit = on && (!s || (n.dataset.name || '').includes(s)) && (!el || n.dataset.el === el);
      n.classList.toggle('gw-hit', !!hit);
    });
  };
  q.addEventListener('input', paint);
  els.forEach((b) => b.addEventListener('click', () => { el = el === b.dataset.gwEl ? '' : b.dataset.gwEl; els.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.gwEl === el))); paint(); }));
  track.scrollLeft = track.scrollWidth;
  // rerun sort (+ mobile clip)
  const more = root.querySelector('[data-gw-more]');
  if (more) { root.querySelector('[data-gw-board]').classList.add('gw-clip'); more.hidden = false; more.addEventListener('click', () => { root.querySelector('[data-gw-board]').classList.remove('gw-clip'); more.hidden = true; }); }
  const board = root.querySelector('[data-gw-board]'), rows = [...board.children];
  root.querySelectorAll('[data-gw-sort]').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('[data-gw-sort]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const k = b.dataset.gwSort;
    rows.sort((a, c) => k === 'az' ? a.dataset.name.localeCompare(c.dataset.name) : k === 'runs' ? (c.dataset.runs - a.dataset.runs) || (c.dataset.days - a.dataset.days) : (c.dataset.live - a.dataset.live) || (c.dataset.days - a.dataset.days));
    rows.forEach((r) => board.appendChild(r));
  }));
})();

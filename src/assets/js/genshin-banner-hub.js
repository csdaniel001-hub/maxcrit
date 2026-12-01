/* Server deadlines are explicit UTC instants from the official notice. */
export function bannerState(start, end, now = Date.now()) {
  const a = Date.parse(start), b = Date.parse(end);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a || !Number.isFinite(now)) {
    return { label: 'Scheduled window', remaining: null, target: null };
  }
  if (now >= b) return { label: 'Ended', remaining: null, target: null };
  if (now < a) return { label: 'Upcoming', remaining: a - now, target: start };
  return { label: 'On banner', remaining: b - now, target: end };
}
export function remainingText(ms) {
  if (!Number.isFinite(ms) || ms < 0) return '';
  if (ms < 60000) return 'Less than 1 minute';
  const minutes = Math.floor(ms / 60000);
  const days = Math.floor(minutes / 1440), hours = Math.floor(minutes % 1440 / 60), mins = minutes % 60;
  return days ? `${days}d ${hours}h ${mins}m` : hours ? `${hours}h ${mins}m` : `${mins}m`;
}
export function initBannerTracker(root, clock = () => Date.now()) {
  if (!root || root.dataset.enhanced === 'true') return () => {};
  const rows = Array.from(root.querySelectorAll('[data-server]'));
  const controls = root.querySelector('[data-banner-controls]');
  const select = root.querySelector('[data-banner-select]');
  if (!rows.length || !controls || !select) return () => {};
  root.dataset.enhanced = 'true';
  const tick = () => {
    const now = clock();
    rows.forEach(row => {
      const state = bannerState(row.dataset.start, row.dataset.end, now);
      const label = row.querySelector('[data-banner-state]');
      const count = row.querySelector('[data-banner-count]');
      label.textContent = state.label;
      if (state.remaining !== null) {
        count.textContent = remainingText(state.remaining);
        count.setAttribute('datetime', state.target);
      } else {
        count.textContent = state.label === 'Ended' ? 'Wish period ended' : row.dataset.end;
        count.setAttribute('datetime', row.dataset.end);
      }
      row.dataset.state = state.label.toLowerCase().replace(/ /g, '-');
    });
  };
  const filter = () => rows.forEach(row => { row.hidden = select.value !== 'all' && row.dataset.server !== select.value; });
  select.addEventListener('change', filter);
  controls.hidden = false;
  tick(); filter();
  const timer = setInterval(tick, 15000);
  const wake = () => { if (!document.hidden) tick(); };
  document.addEventListener('visibilitychange', wake);
  return () => { clearInterval(timer); select.removeEventListener('change', filter); document.removeEventListener('visibilitychange', wake); delete root.dataset.enhanced; };
}
if (typeof document !== 'undefined') {
  const go = () => document.querySelectorAll('[data-banner-tracker]').forEach(root => initBannerTracker(root));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go, { once: true });
  else go();
}

(() => {
  'use strict';
  const key = 'nasm-atlas.theme.v1';
  const modes = new Set(['light', 'dark']);
  const root = document.documentElement;
  const system = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  let preference = null;
  let button;

  try {
    const saved = window.localStorage.getItem(key);
    if (modes.has(saved)) preference = saved;
  } catch {
    // file: pages and storage-restricted contexts still have a session theme.
  }

  function update() {
    const mode = preference || (system?.matches ? 'dark' : 'light');
    root.dataset.theme = mode;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = mode === 'dark' ? '#152324' : '#fffefa';
    if (button) {
      const dark = mode === 'dark';
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? 'Միացնել բաց թեման' : 'Միացնել մուգ թեման';
    }
  }

  update();
  if (system?.addEventListener) system.addEventListener('change', update);
  else if (system?.addListener) system.addListener(update);

  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    preference = modes.has(event.newValue) ? event.newValue : null;
    update();
  });

  function mount() {
    const actions = document.querySelector('.mast-actions');
    if (!actions || actions.querySelector('.theme-toggle')) return;
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    button.setAttribute('aria-label', 'Մուգ թեմա');
    button.innerHTML = '<span class="theme-segment theme-day" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg></span><span class="theme-segment theme-night" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M20.6 14.3A8.7 8.7 0 0 1 9.7 3.4a8.8 8.8 0 1 0 10.9 10.9Z"/></svg></span>';
    button.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      update();
      try { window.localStorage.setItem(key, preference); } catch { /* Keep in memory. */ }
    });
    actions.insertBefore(button, actions.querySelector('#menu-button'));
    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once: true});
  else mount();
})();

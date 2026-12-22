/* Header behaviour shared by every page: theme, mobile menu, search. */
(() => {
  const root = document.documentElement;
  const $$ = selector => [...document.querySelectorAll(selector)];

  /* Theme. A saved choice wins; otherwise the page follows the system. */
  const system = matchMedia('(prefers-color-scheme: dark)');
  const saved = () => { try { const v = localStorage.getItem('devfoundy-theme'); return v === 'light' || v === 'dark' ? v : null; } catch { return null; } };
  function paintTheme() {
    const theme = chosen || (system.matches ? 'dark' : 'light');
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0f0e0e' : '#f5f5f3');
    const label = DF.lang === 'ja'
      ? (theme === 'dark' ? 'ライトモードに切り替える' : 'ダークモードに切り替える')
      : `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;
    $$('[data-theme-toggle]').forEach(b => { b.hidden = false; b.setAttribute('aria-label', label); b.title = label; });
  }
  let chosen = saved();
  $$('[data-theme-toggle]').forEach(button => button.addEventListener('click', () => {
    chosen = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('devfoundy-theme', chosen); } catch {}
    paintTheme();
  }));
  system.addEventListener('change', paintTheme);
  window.addEventListener('storage', event => { if (event.key === 'devfoundy-theme' || event.key === null) { chosen = saved(); paintTheme(); } });
  window.addEventListener('pageshow', () => { chosen = saved(); paintTheme(); });
  window.addEventListener('devfoundy-language-change', paintTheme);
  paintTheme();

  /* Mobile menu: a full-height sheet below the bar. Without JavaScript the links simply stay visible. */
  const menu = document.querySelector('[data-menu]');
  const nav = document.getElementById('navigation');
  const wide = matchMedia('(min-width: 56.25em)');
  if (menu && nav) {
    menu.hidden = false;
    const setMenu = (open, focus) => {
      menu.setAttribute('aria-expanded', String(open));
      root.classList.toggle('menu-open', open);
      for (const element of document.querySelectorAll('main, .foot, .skip')) element.inert = open;
      if (focus) menu.focus();
    };
    menu.addEventListener('click', event => {
      const open = menu.getAttribute('aria-expanded') !== 'true';
      setMenu(open);
      /* The links come before the button in the page, so a keyboard press moves up to the first one. */
      if (open && !event.detail) nav.querySelector('a').focus();
    });
    nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && root.classList.contains('menu-open')) setMenu(false, true); });
    wide.addEventListener('change', () => setMenu(false));
    window.addEventListener('pageshow', () => setMenu(false));
  }

  /* Search palette: nothing is downloaded until it is first opened. */
  const opener = document.querySelector('[data-palette]');
  if (opener) {
    opener.hidden = false;
    const mac = /Mac|iPhone|iPad/.test(navigator.platform);
    const key = opener.querySelector('[data-kbd]');
    if (key && !mac) key.textContent = 'Ctrl K';
    opener.setAttribute('aria-keyshortcuts', mac ? 'Meta+K' : 'Control+K');
    let loading;
    const open = () => {
      loading ||= import(new URL(opener.dataset.src, location.href).href);
      loading.then(m => m.open({ css: opener.dataset.css, index: opener.dataset.index, opener })).catch(() => { loading = null; });
    };
    opener.addEventListener('click', open);
    document.addEventListener('keydown', event => {
      if (event.key.toLowerCase() !== 'k' || !(mac ? event.metaKey : event.ctrlKey) || event.altKey || event.shiftKey) return;
      event.preventDefault();
      open();
    });
  }

  /* The bar gains its line once the page has moved. */
  const top = document.querySelector('[data-top]');
  if (top) {
    const mark = document.createElement('i');
    mark.className = 'top-sentinel';
    document.body.prepend(mark);
    new IntersectionObserver(([entry]) => top.classList.toggle('is-stuck', !entry.isIntersecting)).observe(mark);
  }
})();

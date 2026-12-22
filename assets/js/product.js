/* Product pages: the image viewer and the Japanese course files. The changelog's product filter is here too. */
(() => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const onLanguage = run => { run(); addEventListener('devfoundy-language-change', run); };

  /* Image viewer. Without this script each picture is a plain link to its file. */
  const items = [...document.querySelectorAll('[data-zoom]')];
  if (items.length && window.HTMLDialogElement) {
    const icon = d => `<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`;
    const viewer = document.createElement('dialog');
    viewer.className = 'viewer';
    viewer.dataset.noI18n = '';
    viewer.innerHTML = `<div class="viewer-bar"><p aria-live="polite"></p><button type="button" data-close>${icon('m3.5 3.5 9 9m0-9-9 9')}</button></div>
      <div class="viewer-view"><button type="button" data-step="-1">${icon('M10 3 5 8l5 5')}</button><div><img alt=""></div><button type="button" data-step="1">${icon('m6 3 5 5-5 5')}</button></div><p></p>`;
    document.body.append(viewer);
    const view = $('.viewer-view', viewer), counter = $('.viewer-bar p', viewer), caption = viewer.lastElementChild;
    const steps = [...viewer.querySelectorAll('[data-step]')];
    let at = 0;

    const label = () => {
      const link = items[at], text = DF.t(link.dataset.caption || '');
      $('img', viewer).alt = $('img', link).alt;
      caption.textContent = text;
      counter.textContent = DF.t('{n} of {total}').replace('{n}', at + 1).replace('{total}', items.length);
      viewer.setAttribute('aria-label', text || $('img', link).alt);
      $('[data-close]', viewer).setAttribute('aria-label', DF.t('Close'));
      steps[0].setAttribute('aria-label', DF.t('Previous image'));
      steps[1].setAttribute('aria-label', DF.t('Next image'));
    };
    const show = (index, from = 0) => {
      at = (index + items.length) % items.length;
      const image = new Image();
      image.src = items[at].href;
      image.style.setProperty('--from', from);
      image.draggable = false;
      $('img', viewer).replaceWith(image);
      label();
    };
    const step = by => { if (items.length > 1) show(at + by, by); };

    for (const button of steps) button.hidden = items.length < 2;
    items.forEach((link, index) => link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
      event.preventDefault();
      show(index);
      viewer.showModal();
    }));
    viewer.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (button?.dataset.step) step(+button.dataset.step);
      else if (button || event.target.matches('.viewer-view, .viewer-view > div')) viewer.close();
    });
    viewer.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') step(1);
      else if (event.key === 'ArrowLeft') step(-1);
    });
    let start = null;
    view.addEventListener('pointerdown', event => { start = event.pointerType === 'mouse' || !event.isPrimary ? null : event; });
    view.addEventListener('pointerup', event => {
      if (!start) return;
      const x = event.clientX - start.clientX, y = event.clientY - start.clientY;
      start = null;
      if (Math.abs(x) > 48 && Math.abs(x) > 2 * Math.abs(y)) step(x < 0 ? 1 : -1);
    });
    view.addEventListener('pointercancel', () => { start = null; });
    /* Focus goes back to the picture last looked at, which may not be the one first opened. */
    viewer.addEventListener('close', () => items[at].focus());
    addEventListener('devfoundy-language-change', () => { if (viewer.open) label(); });
  }

  /* The beginner course has a Japanese workbook on this site and a Japanese README. */
  const course = 'https://github.com/DevFoundy/devfoundry-first-website';
  const links = [...document.querySelectorAll('.actions a')].filter(a => a.href.startsWith(course)).map(a => [a, a.href]);
  if (links.length) onLanguage(() => links.forEach(([a, english]) => {
    a.href = DF.lang !== 'ja' ? english : english.endsWith('.pdf') ? `${DF.root}course/DevFoundry-First-Website-Japanese.pdf` : `${course}/blob/main/README.ja.md`;
  }));

  /* Changelog filter, kept in the address so a product can be linked to. */
  const filter = $('[data-log-filter]');
  if (filter) {
    const select = $('select', filter), status = $('[data-log-status]');
    const releases = [...document.querySelectorAll('[data-release]')], months = [...document.querySelectorAll('[data-month]')];
    const apply = () => {
      let shown = 0;
      for (const r of releases) { r.hidden = Boolean(select.value) && r.dataset.release !== select.value; shown += !r.hidden; }
      for (const m of months) m.hidden = !m.querySelector('[data-release]:not([hidden])');
      status.textContent = DF.t('{n} releases shown').replace('{n}', shown);
    };
    const fromAddress = () => {
      const wanted = new URLSearchParams(location.search).get('product') || '';
      select.value = [...select.options].some(o => o.value === wanted) ? wanted : '';
      apply();
    };
    select.addEventListener('change', () => {
      history.pushState(null, '', location.pathname + (select.value ? `?product=${select.value}` : ''));
      apply();
    });
    addEventListener('popstate', fromAddress);
    addEventListener('devfoundy-language-change', apply);
    filter.hidden = false;
    fromAddress();
  }
})();

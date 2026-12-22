/* Filters the product list that is already in the page and keeps the filters in the address. */
(() => {
  const form = document.querySelector('[data-finder]'), list = document.querySelector('[data-catalogue]');
  if (!form || !list) return;
  const { q, status } = form.elements;
  const entries = [...list.querySelectorAll('[data-entry]')];
  const groups = [...list.querySelectorAll('[data-group]')];
  const result = list.querySelector('[data-result]'), count = list.querySelector('[data-count]'), empty = list.querySelector('[data-empty]'), announce = list.querySelector('[data-announce]');
  const plain = text => text.normalize('NFKC').toLowerCase().trim();
  const has = (select, value) => [...select].some(o => o.value === value);

  const read = () => ({ q: q.value.trim(), category: form.elements.category.value, status: status.value });
  const on = state => Boolean(state.q || state.category || state.status);
  const address = state => {
    const params = new URLSearchParams(Object.entries(state).filter(([, v]) => v));
    return location.pathname + (params.size ? `?${params}` : '');
  };

  function apply(state) {
    const words = plain(state.q).split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const entry of entries) {
      const { category, status: s, search } = entry.dataset;
      const ok = (!state.category || category === state.category) && (!state.status || s === state.status) && words.every(w => search.includes(w));
      entry.hidden = !ok;
      shown += ok;
    }
    for (const group of groups) group.hidden = !group.querySelector('[data-entry]:not([hidden])');
    list.dataset.view = on(state) ? 'list' : 'browse';
    result.hidden = !on(state) || !shown;
    empty.hidden = shown > 0;
    /* The visible count comes and goes, so a line that is always there does the announcing. */
    announce.textContent = count.textContent = shown === 1 ? DF.t('1 product') : shown ? DF.t('{n} products').replace('{n}', shown) : DF.t('No products match');
  }

  function fromAddress() {
    const params = new URLSearchParams(location.search);
    const kinds = form.elements.category, kind = params.get('category') || '', st = params.get('status') || '';
    q.value = params.get('q') || '';
    /* Not kinds.value = '': Chrome ignores an empty value on a radio list, so Back would keep the old filter. */
    for (const radio of kinds) radio.checked = radio.value === (has(kinds, kind) ? kind : '');
    status.value = has(status.options, st) ? st : '';
    /* A link to one product wins over a filter that would hide it. */
    const target = document.getElementById(location.hash.slice(1));
    apply(read());
    if (target?.closest('[hidden]') && list.contains(target)) { form.reset(); apply(read()); target.scrollIntoView(); }
  }

  /* Choosing a filter is a step you can go back from; typing is one step however many letters. */
  let typing = false;
  form.addEventListener('input', event => {
    const state = read(), next = address(state), search = event.target === q;
    history[search && typing ? 'replaceState' : 'pushState'](null, '', next);
    typing = search;
    apply(state);
  });
  q.addEventListener('blur', () => { typing = false; });
  form.addEventListener('submit', event => { event.preventDefault(); q.blur(); });
  list.addEventListener('click', event => {
    if (!event.target.closest('[data-reset]')) return;
    form.reset();
    history.pushState(null, '', address(read()));
    apply(read());
    q.focus();
  });
  addEventListener('popstate', () => { typing = false; fromAddress(); });
  addEventListener('hashchange', fromAddress);
  addEventListener('devfoundy-language-change', () => apply(read()));
  form.hidden = false;
  fromAddress();

  /* The picture beside the index shows whichever row is under the pointer or has focus. */
  const preview = list.querySelector('[data-preview]');
  let current = list.querySelector('.more-products [data-entry]');
  const show = event => {
    const entry = event.target.closest('[data-entry]');
    if (!entry || entry === current || !preview.checkVisibility()) return;
    current = entry;
    const art = entry.querySelector('.media').cloneNode(true);
    art.style.removeProperty('--vt');
    for (const img of art.querySelectorAll('img')) { img.sizes = '400px'; img.loading = 'eager'; }
    preview.replaceChildren(art);
  };
  const more = list.querySelector('.more-products ul');
  more.addEventListener('pointerover', show);
  more.addEventListener('focusin', show);
})();

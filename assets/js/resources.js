/*
 * The cheat sheets: filter, copy, print and the section index. Also swaps the
 * parts Japanese readers need that the dictionary cannot reach: text inside
 * code, the Python download and the course files.
 */
(() => {
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const status = document.querySelector('[data-status]');
  const japanese = () => DF.lang === 'ja';

  $$('[data-print]').forEach(button => button.addEventListener('click', () => window.print()));

  /* Copy. Buttons are built here, so nothing dead is on the page without JavaScript. */
  const icons = {
    copy: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 3.5v-1h-8v8h1"/></svg>',
    done: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.5 3.5 3.5L13 4.5"/></svg>'
  };
  const copies = [
    ...$$('tr[data-copy]').map(row => ({ host: row.cells[1], code: row.cells[0].firstElementChild, text: () => row.dataset.copy, name: () => row.dataset.copy })),
    ...$$('.code-wrap').map(wrap => ({ host: wrap, code: wrap.querySelector('code'), text: () => wrap.querySelector('code').textContent, name: () => wrap.parentElement.querySelector('h3').textContent }))
  ];
  const label = item => {
    const verb = DF.t('Copy code');
    item.button.setAttribute('aria-label', japanese() ? `${verb}：${item.name()}` : `${verb}: ${item.name()}`);
  };
  async function copy(item) {
    clearTimeout(item.timer);
    try {
      await navigator.clipboard.writeText(item.text());
      status.textContent = DF.t('Code copied.');
      item.button.innerHTML = icons.done;
      item.button.classList.add('is-done');
      item.timer = setTimeout(() => {
        item.button.innerHTML = icons.copy;
        item.button.classList.remove('is-done');
        status.textContent = '';
      }, 1800);
    } catch {
      getSelection().selectAllChildren(item.code);
      status.textContent = DF.t('Code selected. Press Ctrl+C or Command+C to copy.');
    }
  }
  for (const item of copies) {
    item.button = document.createElement('button');
    item.button.type = 'button';
    item.button.className = 'copy';
    item.button.innerHTML = icons.copy;
    item.button.addEventListener('click', () => copy(item));
    item.host.append(item.button);
  }

  /* Filter. Both languages are filtered together; only the one on show is counted. */
  const input = document.getElementById('sheet-filter');
  const marks = window.Highlight && CSS.highlights ? new Highlight() : null;
  if (marks) CSS.highlights.set('sheet-filter', marks);
  function mark(row, words) {
    const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) for (const word of words) {
      const text = walker.currentNode.nodeValue.toLowerCase();
      for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + word.length)) {
        const range = new Range();
        range.setStart(walker.currentNode, at);
        range.setEnd(walker.currentNode, at + word.length);
        marks.add(range);
      }
    }
  }
  function filter(announce) {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    let total = 0;
    marks?.clear();
    for (const section of $$('.reference')) {
      let count = 0;
      for (const sheet of $$('.sheet', section)) {
        const shown = sheet.classList.contains('language-ja') === japanese();
        for (const row of $$('tbody tr, .sheet-note', sheet)) {
          const text = row.textContent.toLowerCase();
          const hit = words.every(word => text.includes(word));
          row.hidden = !hit;
          if (!hit || !shown) continue;
          if (words.length && marks) mark(row, words);
          count += row.matches('tr') || words.length ? 1 : 0;
        }
        sheet.querySelector('table').hidden = !sheet.querySelector('tbody tr:not([hidden])');
      }
      section.hidden = !count;
      total += count;
      document.querySelector(`[data-count="${section.id}"]`).textContent = count;
    }
    document.querySelector('[data-none]').hidden = total > 0;
    if (announce) status.textContent = !words.length ? '' : japanese() ? `${total}件見つかりました。` : `${total} ${total === 1 ? 'match' : 'matches'}.`;
  }
  if (input) {
    const clear = () => { input.value = ''; filter(); };
    input.addEventListener('input', () => {
      filter(true);
      /* Keep the first result in view when typing from further down the list. */
      const list = document.querySelector('.sheet-list');
      if (list.getBoundingClientRect().top < 0) list.scrollIntoView({ behavior: 'instant' });
    });
    input.addEventListener('keydown', event => { if (event.key === 'Escape' && input.value) { event.preventDefault(); clear(); } });
    document.querySelector('[data-clear]').addEventListener('click', () => { clear(); input.focus(); });
    /* A link to a sheet always works, even if the filter has hidden it. */
    document.addEventListener('click', event => {
      const target = event.target.closest('a[href^="#"]')?.hash;
      if (target && document.querySelector(target)?.hidden) clear();
    });
    /* The same for a sheet chosen in the search dialog, which only changes the address. */
    addEventListener('hashchange', () => {
      const target = document.getElementById(location.hash.slice(1));
      if (!target?.hidden) return;
      clear();
      target.scrollIntoView();
    });
  }

  /* Mark the section being read in the index. */
  const index = new Map($$('.sheet-index a[href^="#"]').map(link => [link.hash.slice(1), link]));
  const watch = new IntersectionObserver(entries => {
    for (const entry of entries) index.get(entry.target.id)?.toggleAttribute('data-here', entry.isIntersecting);
    for (const link of index.values()) link.hasAttribute('data-here') ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current');
  }, { rootMargin: '-30% 0px -69% 0px' });
  index.forEach((link, id) => { const section = document.getElementById(id); if (section) watch.observe(section); });

  /* Strings inside Python code. The keys keep their trailing spaces, so DF.t cannot look them up. */
  const codes = $$('pre code').map(node => ({ node, english: node.textContent }));
  const download = document.querySelector('[data-download]');
  const course = $$('a[href*="DevFoundy/devfoundry-first-website"]').map(link => ({ link, english: link.href }));

  async function paint() {
    const words = codes.length && japanese() ? await DF.load() : {};
    const ja = japanese();
    for (const { node, english } of codes) {
      node.textContent = ja
        ? english.replace(/(["'])(.*?)\1/g, (literal, quote, value) => Object.hasOwn(words, value) ? quote + words[value] + quote : literal)
        : english;
    }
    if (download) download.href = `${DF.root}resources/python-if-examples${ja ? '-ja' : ''}.py`;
    for (const { link, english } of course) {
      link.href = !ja ? english
        : english.endsWith('.pdf') ? `${DF.root}course/DevFoundry-First-Website-Japanese.pdf`
          : `${english}/blob/main/README.ja.md`;
    }
    copies.forEach(label);
    if (input) filter();
  }
  window.addEventListener('devfoundy-language-change', paint);
  paint();
})();

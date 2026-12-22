/*
 * Archive search, category filter and the Articles/Notebook views.
 * The page works without this: every entry and both views are in the HTML.
 *
 * The address carries the state: #articles or #notebook for the view, and
 * ?q= and ?category= for a search.
 */
(() => {
  const list = document.querySelector('.journal-list');
  const tools = document.querySelector('.journal-tools');
  if (!list || !tools) return;
  const byId = id => document.getElementById(id);
  const search = byId('journal-search'), category = byId('journal-category');
  const reset = byId('journal-reset'), status = byId('journal-results'), empty = byId('journal-empty');
  const views = [...list.querySelectorAll('.journal-view')];
  const switches = [...list.querySelectorAll('.journal-switch a')];
  const normalize = value => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’‘]/g, "'");
  const textOf = entry => normalize(['a', '.entry-dek', '.entry-category'].map(part => entry.querySelector(part).textContent).join(' '));

  /* The category select keeps English values, so entries are matched by their position in it. */
  const names = new Map([...category.options].map(option => [option.textContent, option.value]));
  const posts = [...list.querySelectorAll('.entry')].map(entry => ({
    entry,
    view: entry.closest('.journal-view').id,
    category: names.get(entry.querySelector('.entry-category').textContent),
    english: '', text: ''
  }));
  const groups = [...list.querySelectorAll('.month,.notebook-group')];

  /* Other hashes, such as the "Back to top" link, leave the view as it is. */
  let view = 'articles';
  const viewFromHash = () => ({ '': 'articles', '#articles': 'articles', '#notebook': 'notebook' })[location.hash] ?? view;
  view = viewFromHash();

  function readAddress() {
    const params = new URLSearchParams(location.search);
    search.value = params.get('q') || '';
    const wanted = params.get('category') || '';
    category.value = [...names.values()].includes(wanted) ? wanted : '';
    view = viewFromHash();
  }

  function writeAddress() {
    const url = new URL(location.href);
    for (const [name, value] of [['q', search.value.trim()], ['category', category.value]]) {
      if (value) url.searchParams.set(name, value); else url.searchParams.delete(name);
    }
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }

  function describe(filtering, count, counts) {
    const ja = DF.lang === 'ja';
    if (!filtering) return ja ? `${counts[view]}件 · 新しい順` : `${counts[view]} entries · newest first`;
    if (ja) return `${posts.length}件中${count}件が見つかりました（記事${counts.articles}件、ノート${counts.notebook}件）`;
    return `${count} ${count === 1 ? 'entry' : 'entries'} found · ${counts.articles} in Articles, ${counts.notebook} in Notebook`;
  }

  /* One view at a time while browsing; a search or category looks through both. */
  function render() {
    const words = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    const filtering = Boolean(words.length || category.value);
    const counts = { articles: 0, notebook: 0 };
    for (const post of posts) {
      const matches = (!category.value || post.category === category.value) && words.every(word => post.text.includes(word));
      post.entry.hidden = !matches;
      if (matches) counts[post.view] += 1;
    }
    const count = counts.articles + counts.notebook;
    for (const group of groups) group.hidden = !group.querySelector('.entry:not([hidden])');
    for (const section of views) section.hidden = filtering ? counts[section.id] === 0 : section.id !== view;
    for (const link of switches) {
      const name = link.dataset.view;
      link.querySelector('.journal-count').textContent = counts[name];
      link.hidden = filtering && counts[name] === 0;
      if (!filtering && name === view) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    list.classList.toggle('is-filtering', filtering);
    list.classList.toggle('is-browsing', !filtering);
    empty.hidden = count !== 0;
    reset.hidden = !filtering;
    const message = describe(filtering, count, counts);
    if (status.textContent !== message) status.textContent = message;
  }

  /*
   * Match the English and whatever is shown now. The words in the address stand
   * in for the English when Japanese was painted before this script ran.
   */
  function index() {
    for (const post of posts) {
      const shown = textOf(post.entry);
      if (DF.lang === 'en') post.english = shown;
      post.text = `${post.english} ${shown} ${post.entry.querySelector('a').pathname.replace(/-/g, ' ')}`;
    }
  }

  for (const link of switches) link.addEventListener('click', event => {
    /* While filtering, both views are on the page and the link simply jumps to one. */
    if (search.value.trim() || category.value || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    if (view === link.dataset.view) return;
    view = link.dataset.view;
    history.pushState(null, '', link.hash);
    render();
  });
  const follow = () => {
    const target = [...views].find(section => `#${section.id}` === location.hash);
    const wasHidden = target?.hidden;
    readAddress();
    render();
    /* The browser could not scroll to a section that was still hidden. */
    if (wasHidden && !target.hidden) target.scrollIntoView();
  };
  addEventListener('popstate', follow);
  addEventListener('hashchange', follow);
  addEventListener('devfoundy-language-change', () => { index(); render(); });

  const change = () => { render(); writeAddress(); };
  search.addEventListener('input', change);
  category.addEventListener('change', change);
  tools.addEventListener('submit', event => { event.preventDefault(); change(); });
  reset.addEventListener('click', () => {
    search.value = '';
    category.value = '';
    change();
    search.focus();
  });

  readAddress();
  index();
  render();
  /* The notebook sits below the articles in the HTML, so the browser's own jump lands too low. */
  if (location.hash === '#notebook') byId('notebook').scrollIntoView({ behavior: 'instant' });
})();

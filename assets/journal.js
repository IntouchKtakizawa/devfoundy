(() => {
  const tools = document.querySelector('.journal-tools');
  if (!tools) return;
  const search = document.getElementById('journal-search');
  const category = document.getElementById('journal-category');
  const reset = document.getElementById('journal-reset');
  const status = document.getElementById('journal-results');
  const empty = document.getElementById('journal-empty');
  const views = [...document.querySelectorAll('.journal-view')];
  const switches = [...document.querySelectorAll('.journal-switch a')];
  const normalize = value => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’‘]/g, "'");

  // Categories are grouped by scripts/build-journal.mjs when it writes the cards.
  const posts = Array.from(document.querySelectorAll('.journal-list .blog-post'), card => ({
    card,
    category: card.querySelector('.blog-meta span').textContent.trim(),
    english: normalize(card.textContent),
    text: normalize(card.textContent),
    view: card.closest('.journal-view').id,
    group: card.closest('.notebook-group')
  }));
  const groups = [...new Set(posts.map(post => post.group).filter(Boolean))];
  const categories = [...new Set(posts.map(post => post.category))].sort((a, b) => a.localeCompare(b));
  for (const label of categories) {
    const option = document.createElement('option');
    option.value = label;
    option.textContent = label;
    category.append(option);
  }

  const viewFromHash = () => location.hash === '#notebook' ? 'notebook' : 'articles';
  let view = viewFromHash();

  function describe(filtering, count, counts) {
    const japanese = document.documentElement.lang === 'ja';
    if (!filtering) return japanese ? `${counts[view]}件 · 新しい順` : `${counts[view]} entries · newest first`;
    if (japanese) return `${posts.length}件中${count}件が見つかりました（記事${counts.articles}件、ノート${counts.notebook}件）`;
    return `${count} ${count === 1 ? 'entry' : 'entries'} found · ${counts.articles} in Articles, ${counts.notebook} in Notebook`;
  }

  // One view at a time while browsing; a search or category looks through both.
  function render() {
    const words = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    const filtering = Boolean(words.length || category.value);
    const counts = { articles: 0, notebook: 0 };
    for (const post of posts) {
      const matches = (!category.value || post.category === category.value) && words.every(word => post.text.includes(word));
      post.card.hidden = !matches;
      if (matches) counts[post.view]++;
    }
    const count = counts.articles + counts.notebook;
    for (const section of views) section.hidden = filtering ? counts[section.id] === 0 : section.id !== view;
    for (const group of groups) group.hidden = !posts.some(post => post.group === group && !post.card.hidden);
    for (const link of switches) {
      const name = link.dataset.view;
      link.querySelector('.journal-count').textContent = counts[name];
      link.hidden = filtering && counts[name] === 0;
      if (!filtering && name === view) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    empty.hidden = count !== 0;
    const message = describe(filtering, count, counts);
    if (status.textContent !== message) status.textContent = message;
    reset.hidden = !search.value && !category.value;
  }

  for (const link of switches) link.addEventListener('click', event => {
    // While filtering, both views are on the page and the link simply jumps to one.
    if (search.value.trim() || category.value || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    if (view === link.dataset.view) return;
    view = link.dataset.view;
    history.pushState(null, '', link.hash);
    render();
  });
  function followHash() {
    view = viewFromHash();
    render();
  }
  window.addEventListener('popstate', followHash);
  window.addEventListener('hashchange', followHash);
  window.addEventListener('devfoundy-language-change', () => {
    // Match both the original English and whatever is shown now.
    for (const post of posts) post.text = `${post.english} ${normalize(post.card.textContent)}`;
    render();
  });
  search.addEventListener('input', render);
  category.addEventListener('change', render);
  tools.addEventListener('submit', event => event.preventDefault());
  reset.addEventListener('click', () => {
    search.value = '';
    category.value = '';
    render();
    search.focus();
  });
  tools.hidden = false;
  render();
  if (location.hash === '#notebook') document.getElementById('notebook').scrollIntoView({ behavior: 'instant' });
})();

/*
 * The command palette. shell.js imports this file when the search button or
 * Cmd/Ctrl+K is first used, and calls open(). Entries come from
 * assets/search.json; see scripts/site/pages/search.mjs for their fields.
 */
const EMAIL = 'devfoundy@gmail.com';
const GROUPS = ['actions', 'products', 'pages', 'courses', 'open', 'journal'];
const LIMIT = { journal: 8, products: 8 };
/* Breaks ties between groups: a product or a page is usually what people mean. */
const LEAN = { products: 30, pages: 12, actions: 10, courses: 6, open: 3, journal: 0 };

/* The page dictionaries do not cover text that only exists in here. */
const WORDS = {
  en: {
    label: 'Search DevFoundy', placeholder: 'Search products, pages and posts', close: 'Close', results: 'Results',
    products: 'Products', pages: 'Pages', journal: 'Journal', courses: 'Academy courses', actions: 'Actions', open: 'Open an app',
    live: 'Live', beta: 'Beta', demo: 'Demo', building: 'In development', research: 'Research',
    none: 'Nothing matches “{q}”.', try: 'Try a shorter word, or start from one of these.', count: '{n} results', one: '1 result',
    failed: 'Search could not load. Check your connection and try again.', loading: 'Loading…',
    move: 'Move', go: 'Open', tab: 'New tab', dark: 'Switch to dark theme', light: 'Switch to light theme',
    language: 'Switch to Japanese', copied: 'Copied', external: 'opens another site'
  },
  ja: {
    label: 'DevFoundyを検索', placeholder: 'プロダクト、ページ、記事を検索', close: '閉じる', results: '検索結果',
    products: 'プロダクト', pages: 'ページ', journal: 'ジャーナル', courses: 'Academyのコース', actions: '操作', open: 'アプリを開く',
    live: '公開中', beta: 'ベータ', demo: 'デモ', building: '開発中', research: '研究',
    none: '「{q}」に一致するものはありません。', try: '短い言葉で試すか、次のページからお探しください。', count: '{n}件', one: '1件',
    failed: '検索を読み込めませんでした。接続を確認して、もう一度お試しください。', loading: '読み込み中…',
    move: '移動', go: '開く', tab: '新しいタブ', dark: 'ダークモードに切り替える', light: 'ライトモードに切り替える',
    language: '英語に切り替える', copied: 'コピーしました', external: '別のサイトを開きます'
  }
};
const ja = () => DF.lang === 'ja';
const w = (key, values = {}) => WORDS[ja() ? 'ja' : 'en'][key].replace(/\{(\w)\}/g, (_, name) => values[name]);

const ICONS = {
  search: '<circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3.5 3.5"/>',
  pages: '<path d="M4 2.5h5.500l3 3v8H4z"/><path d="M9.500 2.500v3h3"/>',
  journal: '<path d="M3 3.500h10M3 6.500h10M3 9.500h10M3 12.500h6"/>',
  courses: '<path d="M8 4.500C6.500 3.300 4.500 3 2.500 3v9.500c2 0 4 .3 5.500 1.500 1.500-1.200 3.500-1.500 5.500-1.500V3c-2 0-4 .3-5.500 1.500zM8 4.500V14"/>',
  open: '<path d="M5 3h8v8M13 3 3 13"/>',
  products: '<path d="M2.500 2.500h4.500v4.500H2.500zM9 2.500h4.500v4.500H9zM2.500 9h4.500v4.500H2.500zM9 9h4.500v4.500H9z"/>',
  theme: '<circle cx="8" cy="8" r="5.500"/><path class="fill" d="M8 2.500a5.500 5.500 0 0 1 0 11z"/>',
  language: '<circle cx="8" cy="8" r="5.500"/><path d="M2.500 8h11M8 2.500c3 3.300 3 7.700 0 11M8 2.500c-3 3.300-3 7.700 0 11"/>',
  email: '<path d="M2.500 4h11v8.500h-11z"/><path d="m2.500 4.500 5.500 4 5.500-4"/>'
};
const icon = name => `<svg class="i" viewBox="0 0 16 16" aria-hidden="true">${ICONS[name]}</svg>`;

/* ---------- matching ---------- */

/* One character in, one character out, so positions in the folded text are positions in the original.
   Full-width letters, case, curly apostrophes and the two kana sets are all treated alike. */
function fold(text) {
  let out = '';
  for (let i = 0; i < text.length; i += 1) {
    let c = text[i].normalize('NFKC').toLowerCase();
    if (c.length !== 1) c = text[i];
    if (c === '’' || c === '‘') c = "'";
    if (c >= 'ァ' && c <= 'ヶ') c = String.fromCharCode(c.charCodeAt(0) - 0x60);
    out += c;
  }
  return out;
}
/* Japanese has no spaces, so any position is as good as the start of a word. */
const JAPANESE = /[\u3040-\u30ff\u3400-\u9fff]/;
const isLetter = c => c !== undefined && /[\p{L}\p{N}]/u.test(c);

/* Best place for one search word: prefix, then a word's start, then anywhere, then letters in order. */
function find(word, text, loose, raw = text) {
  if (!text) return null;
  let at = text.indexOf(word), inside = null;
  while (at !== -1) {
    if (at === 0) return { score: 100, ranges: [[0, word.length]] };
    /* "chess" in FoundyChess counts as a word too. */
    if (!isLetter(text[at - 1]) || JAPANESE.test(word) || (/[A-Z]/.test(raw[at]) && /[a-z]/.test(raw[at - 1]))) return { score: 92, ranges: [[at, at + word.length]] };
    inside ??= { score: 60, ranges: [[at, at + word.length]] };
    at = text.indexOf(word, at + 1);
  }
  if (inside) return inside;
  if (!loose || word.length < 2 || !/^[a-z0-9]+$/.test(word)) return null;
  /* "swrite" or "fcards": letters in order, starting at a word and not spread too thin. */
  for (let start = 0; start < text.length; start += 1) {
    if (text[start] !== word[0] || isLetter(text[start - 1])) continue;
    const ranges = [[start, start + 1]];
    let i = start + 1;
    for (const letter of word.slice(1)) {
      const next = text.indexOf(letter, i);
      if (next === -1) { i = Infinity; break; }
      if (next === ranges.at(-1)[1]) ranges.at(-1)[1] += 1;
      else ranges.push([next, next + 1]);
      i = next + 1;
    }
    if (i - start <= word.length * 2 + 3) return { score: Math.max(20, 46 - 4 * ranges.length), ranges };
  }
  return null;
}

function match(item, words, whole) {
  let score = 0;
  const marks = { t: [], tj: [], s: [], sj: [] };
  const shown = ja() ? ['tj', 't'] : ['t', 'tj'];
  for (const word of words) {
    let best = 0;
    for (const field of shown) {
      const hit = find(word, item.f[field], true, item[field]);
      if (!hit) continue;
      marks[field].push(...hit.ranges);
      best = Math.max(best, hit.score);
    }
    for (const field of ['s', 'sj', 'k']) {
      const hit = find(word, item.f[field], false);
      if (!hit) continue;
      marks[field]?.push(...hit.ranges);
      best = Math.max(best, hit.score * (field === 'k' ? .5 : .8));
    }
    /* Descriptions only help words long enough to mean something; Japanese words are short. */
    if (!best && word.length > (/[a-z]/.test(word) ? 2 : 1)) for (const field of ['d', 'dj']) {
      const hit = find(word, item.f[field], false);
      if (hit && (hit.score > 60 || !/[a-z]/.test(word))) best = Math.max(best, hit.score / 5);
    }
    if (!best) return null;
    score += best;
  }
  score /= words.length;
  if (item.f.t === whole || item.f.tj === whole) score += 40;
  else if (words.length > 1 && (item.f.t.includes(whole) || item.f.tj.includes(whole))) score += 20;
  return { item, marks, score: score + LEAN[item.g] + (item.core ? 3 : 0) };
}

/* ---------- the dialog ---------- */

let dialog, input, list, note, live, styles, loading, entries, rows = [], active = -1, before, unlock;

function build() {
  dialog = document.createElement('dialog');
  dialog.className = 'palette';
  dialog.dataset.noI18n = '';
  dialog.innerHTML = `
    <div class="palette-bar">${icon('search')}
      <input class="palette-input" type="text" role="combobox" aria-expanded="true" aria-controls="palette-list" aria-autocomplete="list" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" autofocus>
      <button class="palette-close" type="button"><span></span> <kbd>esc</kbd></button>
    </div>
    <p class="palette-note" hidden></p>
    <div class="palette-list" id="palette-list" role="listbox"></div>
    <p class="palette-keys" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> <i></i></span><span><kbd>↵</kbd> <i></i></span><span><kbd>${/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'}</kbd><kbd>↵</kbd> <i></i></span></p>
    <div class="sr" role="status"></div>`;
  input = dialog.querySelector('input');
  list = dialog.querySelector('[role="listbox"]');
  note = dialog.querySelector('.palette-note');
  live = dialog.querySelector('[role="status"]');
  document.body.append(dialog);

  input.addEventListener('input', () => render());
  dialog.addEventListener('keydown', onKey);
  dialog.addEventListener('close', () => { unlock?.(); unlock = null; });
  /* Close on the backdrop only when the press started there, not after selecting text. */
  let outside = false;
  dialog.addEventListener('pointerdown', event => { outside = event.target === dialog; });
  dialog.addEventListener('click', event => {
    if (outside && event.target === dialog) return close();
    if (event.target.closest('.palette-close')) return close();
    const row = event.target.closest('[role="option"]');
    if (row) choose(row, event.metaKey || event.ctrlKey);
  });
  dialog.addEventListener('auxclick', event => {
    const row = event.button === 1 && event.target.closest('[role="option"]');
    if (row) { event.preventDefault(); choose(row, true); }
  });
  /* Typing goes to the field wherever the press lands. */
  list.addEventListener('mousedown', event => event.preventDefault());
  /* pointermove, not pointerover: rows scrolling under a still pointer must not steal the selection. */
  list.addEventListener('pointermove', event => {
    const row = event.pointerType === 'mouse' && event.target.closest('[role="option"]');
    if (row) select(rows.indexOf(row), false);
  });
  window.addEventListener('devfoundy-language-change', () => { if (dialog.open) { label(); render(true); } });
  /* A page kept for the back button must not come back with the palette open. */
  window.addEventListener('pagehide', () => { if (dialog.open) dialog.close(); });
  /* On phones the keyboard covers the page; keep the sheet to the part that is left. */
  window.visualViewport?.addEventListener('resize', fit);
}

const fit = () => dialog.style.setProperty('--palette-h', `${Math.round(window.visualViewport?.height || innerHeight)}px`);

function label() {
  dialog.setAttribute('aria-label', w('label'));
  input.setAttribute('aria-label', w('label'));
  input.placeholder = w('placeholder');
  list.setAttribute('aria-label', w('results'));
  dialog.querySelector('.palette-close span').textContent = w('close');
  dialog.querySelectorAll('.palette-keys i').forEach((node, i) => { node.textContent = w(['move', 'go', 'tab'][i]); });
}

/* Stops the page scrolling without letting it move sideways when its scrollbar goes. */
function lock() {
  const { style, clientWidth } = document.documentElement;
  const bar = innerWidth - clientWidth;
  const kept = [style.overflow, style.scrollbarGutter, style.paddingRight];
  style.overflow = 'hidden';
  if (bar && CSS.supports('scrollbar-gutter', 'stable')) style.scrollbarGutter = 'stable';
  else if (bar) style.paddingRight = `${bar}px`;
  return () => { [style.overflow, style.scrollbarGutter, style.paddingRight] = kept; };
}

function css(href) {
  styles ||= new Promise((done, fail) => {
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href, onload: done, onerror: () => { link.remove(); styles = null; fail(new Error('palette.css')); } });
    document.head.append(link);
  });
  return styles;
}

function load(index) {
  loading ||= fetch(index).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then(items => {
    entries = items.map(item => ({ ...item, f: Object.fromEntries(['t', 'tj', 's', 'sj', 'd', 'dj', 'k'].map(name => [name, fold(item[name] || '')])) }));
  }).catch(() => { loading = null; });
  return loading;
}

let opening = false;
export async function open({ css: sheet, index, opener }) {
  if (opening) return;
  if (dialog?.open) { close(); return; }
  opening = true;
  try {
    const ready = load(index);
    await css(sheet);
    if (!dialog) build();
    before = document.activeElement && document.activeElement !== document.body ? document.activeElement : opener;
    input.value = '';
    label();
    fit();
    /* A short wait avoids flashing "Loading" when the index is a moment behind the stylesheet. */
    if (!entries) await Promise.race([ready, new Promise(done => setTimeout(done, 120))]);
    render();
    unlock = lock();
    dialog.showModal();
    input.focus();
    if (!entries) ready.then(() => { if (dialog.open) render(); });
    before = before?.closest?.('dialog, body') ? before : opener;
  } finally { opening = false; }
}

function close() {
  if (!dialog.open) return;
  dialog.close();
  /* The button may be out of sight, for example behind a closed menu. */
  if (before?.isConnected && before.checkVisibility?.() !== false) before.focus({ preventScroll: true });
}

/* ---------- results ---------- */

function results(query) {
  if (!query) return entries.filter(item => item.core).map(item => ({ item, marks: {}, score: 0 }));
  const words = query.split(/\s+/);
  return entries.map(item => match(item, words, query)).filter(Boolean).sort((a, b) => b.score - a.score);
}

function grouped(found, query) {
  const groups = GROUPS.map(name => ({ name, hits: found.filter(hit => hit.item.g === name) })).filter(group => group.hits.length);
  /* Nothing typed: what the studio makes, where things are, then what you can change. */
  if (!query) return ['products', 'pages', 'actions'].map(name => groups.find(group => group.name === name)).filter(Boolean);
  groups.sort((a, b) => b.hits[0].score - a.hits[0].score);
  return groups.map(({ name, hits }) => ({ name, hits: hits.slice(0, LIMIT[name] || 5) }));
}

/* Text is always added as text; only <mark> comes from here. */
function marked(text, ranges = []) {
  const part = document.createDocumentFragment();
  let at = 0;
  for (const [from, to] of [...ranges].sort((a, b) => a[0] - b[0] || b[1] - a[1])) {
    if (to <= at) continue;
    const start = Math.max(from, at);
    part.append(text.slice(at, start));
    const mark = document.createElement('mark');
    mark.textContent = text.slice(start, to);
    part.append(mark);
    at = to;
  }
  part.append(text.slice(at));
  return part;
}
const span = (className, content) => { const node = document.createElement('span'); node.className = className; node.append(content); return node; };

function actionTitle(item) {
  if (item.u === 'do:theme') return w(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  if (item.u === 'do:language') return w('language');
  return null;
}

function option({ item, marks }, id) {
  const row = document.createElement('div');
  row.id = id;
  row.className = 'palette-row';
  row.setAttribute('role', 'option');
  row.setAttribute('aria-selected', 'false');
  row.dataset.url = item.u;

  const face = span('palette-face', '');
  if (item.i) {
    const image = Object.assign(new Image(28, 28), { alt: '', src: DF.root + item.i });
    face.style.setProperty('--field', `var(--${item.c || 'sunken'})`);
    face.classList.add('has-print');
    face.append(image);
  } else face.innerHTML = icon(item.u.startsWith('do:') ? item.u.slice(3) : item.g);

  const mine = ja() && item.tj ? 'tj' : 't', other = mine === 't' ? 'tj' : 't';
  const title = actionTitle(item);
  const text = span('palette-text', span('palette-title', title ? title : marked(item[mine], marks[mine])));
  const kind = ja() && item.sj ? 'sj' : 's';
  /* Found through the other language: show that title too, so the match makes sense. */
  if (!title && marks[other]?.length && !marks[mine].length && item[other] !== item[mine]) {
    const also = span('palette-sub', marked(item[other], marks[other]));
    also.lang = other === 'tj' ? 'ja' : 'en';
    text.append(also);
  } else if (item[kind]) text.append(span('palette-sub', marked(item[kind], marks[kind])));
  row.append(face, text);

  if (item.x) row.append(span(`status status-${item.x}`, w(item.x)));
  if (item.on) row.append(span('palette-date', new Date(`${item.on}T00:00:00Z`).toLocaleDateString(ja() ? 'ja-JP' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })));
  if (/^https?:/.test(item.u)) {
    if (item.g !== 'open') row.insertAdjacentHTML('beforeend', icon('open'));
    row.append(span('sr', w('external')));
  }
  return row;
}

function render(keep) {
  const query = fold(input.value.normalize('NFKC')).trim().replace(/\s+/g, ' ');
  const kept = keep && rows[active]?.dataset.url;
  list.replaceChildren();
  rows = [];
  active = -1;
  note.hidden = Boolean(entries);
  if (!entries) {
    note.textContent = w(loading ? 'loading' : 'failed');
    live.textContent = loading ? '' : note.textContent;
    input.removeAttribute('aria-activedescendant');
    return;
  }
  const found = results(query);
  let groups = grouped(found, query);
  if (!groups.length) {
    note.hidden = false;
    note.replaceChildren(Object.assign(document.createElement('strong'), { textContent: w('none', { q: input.value.trim() }) }), w('try'));
    groups = [{ name: 'pages', hits: ['projects.html', 'journal.html', 'contact.html'].map(u => ({ item: entries.find(item => item.u === u), marks: {} })) }];
  }
  for (const { name, hits } of groups) {
    const group = document.createElement('div');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-labelledby', `palette-${name}`);
    const heading = span('palette-group', w(name));
    heading.id = `palette-${name}`;
    group.append(heading);
    for (const hit of hits) {
      const row = option(hit, `palette-row-${rows.length}`);
      rows.push(row);
      group.append(row);
    }
    list.append(group);
  }
  list.scrollTop = 0;
  select(Math.max(0, kept ? rows.findIndex(row => row.dataset.url === kept) : 0), Boolean(kept));
  const total = found.length ? rows.length : 0;
  live.textContent = !query ? '' : total === 1 ? w('one') : total ? w('count', { n: total }) : note.textContent;
}

function select(index, scroll = true) {
  if (!rows.length || index === active) return;
  rows[active]?.setAttribute('aria-selected', 'false');
  active = index;
  const row = rows[active];
  row.setAttribute('aria-selected', 'true');
  input.setAttribute('aria-activedescendant', row.id);
  if (!scroll) return;
  /* At the top, bring the heading into view with the first row. */
  if (active === 0) list.scrollTop = 0;
  else row.scrollIntoView({ block: 'nearest' });
}

/* ---------- keys and choices ---------- */

function onKey(event) {
  /* Enter, arrows and Esc belong to the input method while Japanese is being composed. */
  if (event.isComposing || event.keyCode === 229) return;
  const last = rows.length - 1;
  const step = { ArrowDown: active === last ? 0 : active + 1, ArrowUp: active <= 0 ? last : active - 1, Home: 0, End: last }[event.key];
  if (event.key === 'Escape') { event.preventDefault(); close(); }
  else if (event.target !== input || event.altKey) return;
  else if (step !== undefined && !event.shiftKey) { event.preventDefault(); if (rows.length) select(step); }
  else if (event.key === 'Enter') { event.preventDefault(); if (rows[active] && !event.repeat) choose(rows[active], event.metaKey || event.ctrlKey); }
}

const actions = {
  theme() { document.querySelector('[data-theme-toggle]')?.click(); render(true); },
  language() { DF.setLanguage(ja() ? 'en' : 'ja'); },
  async email(row) {
    try { await navigator.clipboard.writeText(EMAIL); } catch { location.href = `mailto:${EMAIL}`; return; }
    row.querySelector('.palette-title').textContent = `${w('copied')}: ${EMAIL}`;
    live.textContent = w('copied');
  }
};

function choose(row, newTab) {
  const { url } = row.dataset;
  if (url.startsWith('do:')) { actions[url.slice(3)](row); return; }
  const target = new URL(url, DF.root);
  if (newTab) { window.open(target.href, '_blank', 'noopener'); return; }
  const page = u => u.origin + u.pathname.replace(/(index)?\.html$/, '') + u.search;
  /* Same page: get out of the way first, so the browser can scroll to the section. */
  if (page(target) === page(new URL(location.href))) {
    if (document.documentElement.classList.contains('menu-open')) document.querySelector('[data-menu]')?.click();
    dialog.close();
    /* Setting location.hash does nothing when it is already in the address; this scrolls again. The
       current address is kept because "resources.html" and "resources" are one page here. */
    if (target.hash) location.href = new URL(target.hash, location.href).href;
    else scrollTo({ top: 0 });
    return;
  }
  row.classList.add('is-going');
  location.href = target.href;
}

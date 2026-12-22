#!/usr/bin/env node
/*
 * Builds the journal: the journal page, everything around the words of each
 * post, sitemap.xml and feed.xml. No dependencies.
 *
 *   node scripts/build-journal.mjs           update the files
 *   node scripts/build-journal.mjs --check   change nothing; exit 1 if anything is out of date
 *
 * scripts/build.mjs runs this last. The list of posts, and how to publish one,
 * is in scripts/site/posts.mjs. Running it twice gives the same result.
 *
 * Only text between the journal:* marker comments is generated, plus the id of
 * each heading in a post. The author's prose is never touched.
 */
import { readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { esc, has, MARK, out, read, right, ROOT, rootOf, SITE } from './site/lib.mjs';
import { OLD_NOTEBOOK, POSTS, SERIES, START_HERE } from './site/posts.mjs';
import { bySlug as products } from './site/products.mjs';
import { picture, shots } from './site/shots.mjs';

const CHECK = process.argv.includes('--check');

/* Posts with fewer words than this live in the Notebook. */
const NOTEBOOK_WORDS = 400;
const WORDS_PER_MINUTE = 200;
const RECENT = 4;
const FEED_LENGTH = 30;
const TOC_HEADINGS = 3;
const NOT_PUBLIC = new Set(['404.html', 'coming-soon.html']);
/* Ids the post template already uses. */
const RESERVED = ['main', 'navigation', 'post-title', 'post-series', 'post-series-title', 'post-try-title', 'post-related-title', 'foot-products', 'foot-studio', 'foot-connect'];

const JOURNAL_NAME = 'The DevFoundy journal';
const JOURNAL_ABOUT = 'Project updates, ideas, and the things Kenta learns while building DevFoundy.';

/* ---------- helpers ---------- */

const fail = message => { console.error(`build-journal: ${message}`); process.exit(1); };
const decode = text => text
  .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
  .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/* Replaces what is between one pair of marker comments. */
function region(html, name, content, file) {
  const open = `<!-- journal:${name}:start -->`, close = `<!-- journal:${name}:end -->`;
  const from = html.indexOf(open), to = html.indexOf(close);
  if (from < 0 || to < from || html.indexOf(open, from + 1) >= 0) fail(`${file} needs exactly one ${open} … ${close}`);
  return `${html.slice(0, from + open.length)}\n${content}\n${html.slice(to)}`;
}

const pageUrl = path => SITE + path.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');

const outputs = [];
const output = (path, content) => outputs.push({ path, content, changed: !has(path) || read(path) !== content });

const english = options => time => new Date(time).toLocaleDateString('en-US', { timeZone: 'UTC', ...options });
const fullDate = english({ year: 'numeric', month: 'long', day: 'numeric' });
const monthName = english({ year: 'numeric', month: 'long' });

/* Dates, reading times and "2 of 6" follow a pattern, so their Japanese is written here and not by hand. */
const japanese = new Map();
function patterned(text, translation) { japanese.set(text, translation); return text; }
const dateText = post => patterned(post.date, `${post.iso.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, '$1年$2月$3日')}`);
const minutesRead = post => patterned(`${post.minutes} min read`, `${post.minutes}分で読めます`);
const minutes = post => patterned(`${post.minutes} min`, `${post.minutes}分`);
const place = (n, total) => patterned(`${n} of ${total}`, `全${total}回の${n}回目`);
const time = post => `<time datetime="${post.iso}">${dateText(post)}</time>`;

/* `<` is escaped so that no title can close the script element. */
const jsonLd = data => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')}</script>`;
const PERSON = { '@type': 'Person', name: 'Kenta Takizawa', url: pageUrl('my-story.html') };
const PUBLISHER = { '@type': 'Organization', name: 'DevFoundy', url: SITE };
const SHARE_IMAGE = `${SITE}assets/og/journal.jpg`;

function social({ path, title, description, type, extra = [] }) {
  return [
    `<link rel="canonical" href="${pageUrl(path)}">`,
    `<meta property="og:type" content="${type}">`,
    '<meta property="og:site_name" content="DevFoundy">',
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${pageUrl(path)}">`,
    `<meta property="og:image" content="${SHARE_IMAGE}">`,
    ...extra,
    '<meta name="twitter:card" content="summary_large_image">',
    `<link rel="alternate" type="application/rss+xml" title="${JOURNAL_NAME}" href="${rootOf(path)}feed.xml">`
  ].join('\n');
}

const crumbs = list => ({
  '@type': 'BreadcrumbList',
  itemListElement: list.map(([name, path], index) => ({ '@type': 'ListItem', position: index + 1, name, item: pageUrl(path) }))
});

/* ---------- read the posts ---------- */

const BODY = /<div class="article-body[^>]*>/;

function slugify(text) {
  return text.normalize('NFKD').replace(/[\u0300-\u036f'’‘]/g, '').toLowerCase()
    .replace(/^\d+\.\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
}

const posts = POSTS.map(entry => {
  const path = `blog/${entry.slug}.html`;
  if (!has(path)) fail(`posts.mjs lists ${path}, which does not exist`);
  const ms = Date.parse(`${entry.date}T00:00:00Z`);
  if (Number.isNaN(ms)) fail(`${entry.slug}: "${entry.date}" is not a date`);

  const html = read(path);
  const from = html.search(BODY), to = html.indexOf('<!-- journal:next:start -->');
  if (from < 0 || to < from) fail(`${path} has lost its article body or its journal:next markers`);
  const start = html.indexOf('>', from) + 1;
  const taken = new Set(RESERVED);
  const headings = [];
  const body = html.slice(start, to).replace(/<h([2-4])(?: id="[^"]*")?>([\s\S]*?)<\/h\1>/g, (_, level, content) => {
    const text = content.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const base = slugify(decode(text));
    let id = base;
    for (let n = 2; taken.has(id); n += 1) id = `${base}-${n}`;
    taken.add(id);
    if (level === '2') headings.push({ id, text });
    return `<h${level} id="${id}">${content}</h${level}>`;
  });

  const words = body.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const old = entry.category === OLD_NOTEBOOK;
  return {
    ...entry, path, ms, headings, words, old, iso: entry.date, date: fullDate(ms),
    before: html.slice(0, from), body, after: html.slice(to),
    minutes: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)),
    notebook: old || words < NOTEBOOK_WORDS,
    translated: has(`assets/i18n/blog/${entry.slug}.json`)
  };
});
posts.sort((a, b) => b.ms - a.ms);
const bySlug = new Map(posts.map(post => [post.slug, post]));
if (bySlug.size !== posts.length) fail('posts.mjs lists the same post twice');
const find = slug => bySlug.get(slug) || fail(`unknown post "${slug}"`);
for (const file of readdirSync(join(ROOT, 'blog'))) {
  if (file.endsWith('.html') && !bySlug.has(file.slice(0, -5))) fail(`blog/${file} is not in scripts/site/posts.mjs`);
}

const seriesOf = slug => SERIES.find(series => series.slugs.includes(slug));

function relatedTo(post) {
  if (post.related) return post.related.map(find);
  const taken = new Set([post.slug, ...(seriesOf(post.slug)?.slugs || [])]);
  const others = posts.filter(other => !taken.has(other.slug));
  return [...others.filter(other => other.category === post.category), ...others].slice(0, 2);
}

/* ---------- posts ---------- */

/* Previous/next follows the journal, except that series parts published on the same day run in reading order. */
const sequence = [...posts];
for (const { slugs } of SERIES) {
  for (const ms of new Set(slugs.map(slug => find(slug).ms))) {
    const sameDay = slugs.map(find).filter(post => post.ms === ms);
    const places = sameDay.map(post => posts.indexOf(post)).sort((a, b) => b - a);
    sameDay.forEach((post, index) => { sequence[places[index]] = post; });
  }
}

const meta = post => `<p class="meta"><span>${esc(post.category)}</span> ${time(post)}</p>`;

function postHead(post) {
  const description = post.description || post.dek;
  const url = pageUrl(post.path);
  return [
    `<meta name="description" content="${esc(description)}">`,
    `<title>${esc(post.pageTitle || `${post.title} — The DevFoundy Journal`)}</title>`,
    social({
      path: post.path, title: post.title, description, type: 'article',
      extra: [
        `<meta property="article:published_time" content="${post.iso}">`,
        `<meta property="article:author" content="${PERSON.url}">`,
        `<meta property="article:section" content="${esc(post.category)}">`
      ]
    }),
    jsonLd({
      '@graph': [
        {
          '@type': 'BlogPosting', headline: post.title, description, datePublished: post.iso, inLanguage: 'en',
          url, mainEntityOfPage: { '@type': 'WebPage', '@id': url }, image: SHARE_IMAGE,
          articleSection: post.category, wordCount: post.words, author: PERSON, publisher: PUBLISHER,
          isPartOf: { '@type': 'Blog', name: JOURNAL_NAME, url: pageUrl('journal.html') }
        },
        crumbs([['DevFoundy', 'index.html'], ['Journal', 'journal.html'], [post.title, post.path]])
      ]
    })
  ].join('\n');
}

/* The same list twice: beside the text on wide screens, folded above it on narrow ones. Only one is ever displayed. */
function contents(post) {
  if (post.headings.length < TOC_HEADINGS) return '';
  const list = `<ol${post.translated ? '' : ' lang="en"'}>${post.headings.map(({ id, text }) => `<li><a href="#${id}">${text}</a></li>`).join('')}</ol>`;
  return `
<div class="toc-rail"><nav class="toc" aria-label="On this page" data-toc><p>On this page</p>${list}</nav></div>
<details class="toc-fold"><summary>On this page</summary><nav aria-label="On this page">${list}</nav></details>`;
}

function postTitle(post) {
  const intro = post.intro ?? post.dek;
  const series = seriesOf(post.slug);
  return `<div class="post-progress" aria-hidden="true" data-progress></div>
<header class="post-head">
<a class="post-back" href="../journal.html">${right}<span>Journal</span></a>
<h1 id="post-title">${esc(post.title)}</h1>${intro ? `\n<p class="lede">${esc(intro)}</p>` : ''}
<p class="meta"><a href="../journal.html?category=${encodeURIComponent(post.category)}#archive">${esc(post.category)}</a> ${time(post)} <span>${minutesRead(post)}</span></p>${series ? `
<p class="post-part"><span>Series</span> <a href="#post-series">${esc(series.name)}</a> <span>${place(series.slugs.indexOf(post.slug) + 1, series.slugs.length)}</span></p>` : ''}
</header>${contents(post)}${post.translated ? '' : `
<p class="post-language" lang="ja" data-no-i18n>この記事の本文は英語のみです。</p>`}`;
}

/* A screenshot when there is one, otherwise the product's print on its own colour. */
function productArt(product) {
  const [shot] = shots(product.slug);
  if (shot) return `<div class="post-try-art shot">${picture(shot, '../', { sizes: '(max-width: 899px) calc(100vw - 2.5rem), 34rem', alt: '' })}</div>`;
  const [, width, height] = read(`assets/prints/${product.print}`).match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  return `<div class="post-try-art" data-tint="${product.tint}"><img src="../assets/prints/${product.print}" width="${width}" height="${height}" alt="" loading="lazy" decoding="async"></div>`;
}

function postNext(post) {
  const parts = [`<div class="post-share">
<button class="btn btn-line" type="button" data-share hidden>Share</button>
<button class="btn btn-line" type="button" data-copy><span>Copy link</span></button>
<span class="sr" role="status" data-copied></span>
</div>`];

  const product = post.product && (products[post.product] || fail(`${post.slug}: unknown product "${post.product}"`));
  if (product) {
    /* The warning dialog belongs to the product page, so those products are only linked there. */
    const live = product.links.live && !product.links.warn;
    parts.push(`<section class="post-try" aria-labelledby="post-try-title">
${productArt(product)}
<div class="post-try-text"><h2 id="post-try-title">${esc(product.name)}</h2><p>${esc(product.tagline)}</p>
<p class="post-try-links">${live ? `<a class="btn" href="${product.links.live}">${esc(product.links.liveLabel)} ${out}</a>` : ''}<a class="link" href="../products/${product.slug}.html">See the product page ${right}</a></p></div>
</section>`);
  }

  const series = seriesOf(post.slug);
  if (series) {
    parts.push(`<section class="post-series" id="post-series" aria-labelledby="post-series-title">
<div><h2 id="post-series-title">${esc(series.name)}</h2><p>${esc(series.about)}</p></div>
<ol>
${series.slugs.map(find).map(item => item === post
    ? `<li><p aria-current="page"><span>${esc(item.title)}</span> <small>This post</small></p></li>`
    : `<li><a href="${item.slug}.html">${esc(item.title)}</a></li>`).join('\n')}
</ol>
</section>`);
  }

  const related = relatedTo(post);
  if (related.length !== 2 || related.includes(post) || related[0] === related[1]) fail(`${post.slug} needs two different related posts`);
  parts.push(`<section class="post-related" aria-labelledby="post-related-title">
<h2 id="post-related-title">Read next</h2>
<ul>
${related.map(item => `<li><h3><a href="${item.slug}.html">${esc(item.title)}</a></h3><p>${esc(item.dek)}</p>${meta(item)}</li>`).join('\n')}
</ul>
</section>`);

  const at = sequence.indexOf(post);
  const older = sequence[at + 1], newer = sequence[at - 1];
  parts.push(`<nav class="post-order" aria-label="Previous and next posts">
${[
    older && `<a class="post-previous" rel="prev" href="${older.slug}.html"><span>Previous post</span> <strong>${esc(older.title)}</strong></a>`,
    newer && `<a class="post-following" rel="next" href="${newer.slug}.html"><span>Next post</span> <strong>${esc(newer.title)}</strong></a>`
  ].filter(Boolean).join('\n')}
</nav>`);
  parts.push(`<nav class="post-end" aria-label="After the article"><a class="link" href="../journal.html">Back to the journal</a> <a class="link" href="../contact.html">Have an idea? Get in touch ${right}</a></nav>`);
  return `<div class="post-next">\n${parts.join('\n')}\n</div>`;
}

for (const post of posts) {
  let html = region(post.before, 'head', postHead(post), post.path);
  html = region(html, 'title', postTitle(post), post.path);
  html += `<div class="article-body prose"${post.translated ? '' : ' lang="en"'}>${post.body}${post.after}`;
  output(post.path, region(html, 'next', postNext(post), post.path));
}

/* ---------- journal page ---------- */

const articles = posts.filter(post => !post.notebook);
const shortNotes = posts.filter(post => post.notebook && !post.old);
const oldNotes = posts.filter(post => post.old);

const [lead, ...others] = posts;
const front = `<section class="lead" aria-labelledby="lead-title">
<a class="lead-story" href="${lead.path}">
${MARK}
<h2 id="lead-title">${esc(lead.title)}</h2>
<p class="lead-dek">${esc(lead.dek)}</p>
<p class="meta"><span>${esc(lead.category)}</span> ${time(lead)} <span>${minutesRead(lead)}</span></p>
</a>
</section>
<section class="recent" aria-labelledby="recent-title">
<h2 id="recent-title">Recent entries</h2>
<ol>
${others.slice(0, RECENT).map(post => `<li><h3><a href="${post.path}">${esc(post.title)}</a></h3>${meta(post)}</li>`).join('\n')}
</ol>
</section>`;

const start = `<section class="journal-start" aria-labelledby="journal-start-title">
<h2 id="journal-start-title">Best places to start</h2>
<ol>
${START_HERE.map(({ slug, reason }) => {
  const post = find(slug);
  return `<li><p class="start-reason">${esc(reason)}</p><h3><a href="${post.path}">${esc(post.title)}</a></h3><p class="start-dek">${esc(post.dek)}</p></li>`;
}).join('\n')}
</ol>
</section>
<section class="journal-series" aria-labelledby="journal-series-title">
<h2 id="journal-series-title">Read a series</h2>
<div>
${SERIES.map(series => `<section class="series"><div><h3>${esc(series.name)}</h3><p>${esc(series.about)}</p></div>
<ol>${series.slugs.map(slug => `<li><a href="blog/${slug}.html">${esc(find(slug).title)}</a></li>`).join('')}</ol></section>`).join('\n')}
</div>
</section>`;

const row = post => `<li class="entry"><time datetime="${post.iso}">${Number(post.iso.slice(8))}</time><div><a href="${post.path}">${esc(post.title)}</a><p class="entry-dek">${esc(post.dek)}</p></div><span class="entry-category">${esc(post.category)}</span><span class="entry-time">${minutes(post)}</span></li>`;

function months(list, level) {
  const groups = Map.groupBy(list, post => post.iso.slice(0, 7));
  return [...groups.values()].map(group => {
    const name = patterned(monthName(group[0].ms), group[0].iso.replace(/^(\d+)-0?(\d+).*$/, '$1年$2月'));
    return `<section class="month"><h${level}>${name}</h${level}><ol>\n${group.map(row).join('\n')}\n</ol></section>`;
  }).join('\n');
}

const categories = [...new Set(posts.map(post => post.category))].sort((a, b) => (a === OLD_NOTEBOOK) - (b === OLD_NOTEBOOK) || a.localeCompare(b));

const archive = `<form class="journal-tools" role="search" aria-label="Search journal entries">
<label class="journal-field" for="journal-search"><span>Search the journal</span><input class="field" id="journal-search" name="q" type="search" placeholder="Search titles or topics…" autocomplete="off" aria-controls="articles notebook"></label>
<label class="journal-field" for="journal-category"><span>Category</span><select class="field" id="journal-category" name="category" aria-controls="articles notebook"><option value="">All categories</option>${categories.map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('')}</select></label>
</form>
<div class="journal-bar">
<div class="journal-switch" role="group" aria-label="Journal views"><a href="#articles" data-view="articles"><span>Articles</span> <span class="journal-count">${articles.length}</span></a><a href="#notebook" data-view="notebook"><span>Notebook</span> <span class="journal-count">${shortNotes.length + oldNotes.length}</span></a></div>
<p class="journal-results" id="journal-results" role="status" aria-live="polite" aria-atomic="true"></p>
<button class="link journal-reset" id="journal-reset" type="button" hidden>Clear filters</button>
</div>
<p class="journal-empty" id="journal-empty" hidden>No entries match your search. Try a different phrase or clear the filters.</p>
<section class="journal-view" id="articles" aria-labelledby="articles-title">
<h3 class="view-title" id="articles-title">Articles</h3>
<div id="journal-grid">
${months(articles, 4)}
</div>
</section>
<section class="journal-view" id="notebook" aria-labelledby="notebook-title">
<h3 class="view-title" id="notebook-title">Notebook</h3>
<p class="notebook-intro">Short notes and unfinished thoughts. Most take about two minutes to read.</p>
<div class="notebook-group">
${months(shortNotes, 4)}
</div>
<div class="notebook-group">
<div class="notebook-old"><h4>Old notebook</h4><p class="notebook-intro">A little history of what Kenta wrote before getting into development.</p></div>
${months(oldNotes, 5)}
</div>
</section>`;

const journalSource = read('journal.html');
const journalAbout = decode(journalSource.match(/<meta name="description" content="([^"]*)"/)?.[1] || fail('journal.html has no description'));
let journal = region(journalSource, 'head', [
  social({ path: 'journal.html', title: 'Journal — DevFoundy', description: journalAbout, type: 'website' }),
  jsonLd({
    '@graph': [
      {
        '@type': 'Blog', name: JOURNAL_NAME, description: JOURNAL_ABOUT, url: pageUrl('journal.html'), inLanguage: 'en',
        author: PERSON, publisher: PUBLISHER,
        blogPost: posts.slice(0, FEED_LENGTH).map(post => ({ '@type': 'BlogPosting', headline: post.title, url: pageUrl(post.path), datePublished: post.iso }))
      },
      crumbs([['DevFoundy', 'index.html'], ['Journal', 'journal.html']])
    ]
  })
].join('\n'), 'journal.html');
for (const [name, content] of Object.entries({ front, start, archive })) journal = region(journal, name, content, 'journal.html');
output('journal.html', journal);

/* ---------- Japanese for dates and reading times ---------- */

const DICTIONARY = 'assets/i18n/journal.json';
const PATTERN = /^(?:[A-Z][a-z]+ (?:\d{1,2}, )?\d{4}|\d+ min(?: read)?|\d+ of \d+)$/;
const dictionary = JSON.parse(read(DICTIONARY));
output(DICTIONARY, `${JSON.stringify({
  ...Object.fromEntries(Object.entries(dictionary).filter(([key]) => !PATTERN.test(key))),
  ...Object.fromEntries([...japanese].sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })))
}, null, 1)}\n`);
for (const post of posts) for (const text of [post.title, post.dek]) {
  if (!dictionary[text]) console.warn(`${DICTIONARY}: no Japanese for "${text}"`);
}

/* ---------- sitemap and feed ---------- */

const pages = [...readdirSync(ROOT), ...readdirSync(join(ROOT, 'products')).map(file => `products/${file}`)]
  .filter(file => file.endsWith('.html') && !NOT_PUBLIC.has(file) && !/<meta name="robots" content="[^"]*noindex/.test(read(file)))
  .sort((a, b) => (b === 'index.html') - (a === 'index.html') || a.localeCompare(b));
/* Only posts carry a date that means something, so only they get a lastmod. */
output('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pages.map(path => ({ path })), ...posts].map(({ path, iso }) => `  <url><loc>${esc(pageUrl(path))}</loc>${iso ? `<lastmod>${iso}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`);

const rfc822 = ms => new Date(ms).toUTCString();
output('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${JOURNAL_NAME}</title>
    <link>${pageUrl('journal.html')}</link>
    <description>${JOURNAL_ABOUT}</description>
    <language>en</language>
    <lastBuildDate>${rfc822(posts[0].ms)}</lastBuildDate>
    <atom:link href="${SITE}feed.xml" rel="self" type="application/rss+xml"/>
${posts.slice(0, FEED_LENGTH).map(post => `    <item>
      <title>${esc(post.title)}</title>
      <link>${pageUrl(post.path)}</link>
      <guid isPermaLink="true">${pageUrl(post.path)}</guid>
      <pubDate>${rfc822(post.ms)}</pubDate>
      <category>${esc(post.category)}</category>
      <description>${esc(post.dek)}</description>
    </item>`).join('\n')}
  </channel>
</rss>
`);

/* ---------- check local links, then write ---------- */

const known = new Set(outputs.map(item => item.path));
for (const { path, content } of outputs.filter(item => item.path.endsWith('.html'))) {
  for (const [, href] of content.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(?:[a-z]+:|\/\/)/i.test(href)) continue;
    const [file, hash] = decode(href).split('#');
    const target = file ? join(dirname(path), file.split('?')[0]) : path;
    if (!known.has(target) && !has(target)) fail(`${path} links to ${href}, which does not exist`);
    if (hash && target === path && !content.includes(`id="${hash}"`)) fail(`${path} links to #${hash}, which is not on the page`);
  }
}

const changed = outputs.filter(item => item.changed);
if (!CHECK) for (const { path, content } of changed) writeFileSync(join(ROOT, path), content);
console.log(`${posts.length} posts: ${articles.length} articles, ${shortNotes.length} short notes, ${oldNotes.length} old notebook entries. ${pages.length + posts.length} sitemap URLs.`);
console.log(`${changed.length} of ${outputs.length} files ${CHECK ? 'are out of date' : 'updated'}.`);
if (CHECK && changed.length) process.exit(1);

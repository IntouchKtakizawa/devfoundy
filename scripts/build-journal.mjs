#!/usr/bin/env node
/*
 * Connects the journal and writes sitemap.xml and feed.xml. No dependencies.
 *
 *   node scripts/build-journal.mjs           update the files
 *   node scripts/build-journal.mjs --check   change nothing; exit 1 if anything is out of date
 *
 * To publish a post: add blog/<slug>.html, add its card to journal.html inside
 * the "journal:archive" markers, give it an entry in RELATED below, then run
 * this script. Running it twice gives the same result.
 *
 * Only text between the journal:* marker comments is generated, plus each
 * post's canonical link. The author's prose is never touched.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://devfoundy.devfoundy.workers.dev/';
const CHECK = process.argv.includes('--check');

/* Posts with fewer words than this (title and dates included) live in the Notebook. */
const NOTEBOOK_WORDS = 400;
const FEED_LENGTH = 30;
const NOT_PUBLIC = new Set(['404.html', 'coming-soon.html']);
const VERSION = { css: 3, js: 3, translations: 3 };

const START_HERE = [
  { slug: 'why-i-build-things-nobody-asked-for', reason: 'Why the projects exist' },
  { slug: 'ai-is-changing-programming-what-does-it-mean-to-be-a-developer', reason: 'On AI and writing code' },
  { slug: 'chess-video-games-and-the-art-of-thinking-ahead', reason: 'Away from the editor' }
];

/* Reading order, oldest first. */
const SERIES = [
  {
    name: 'AI attraction research',
    about: 'Why the project began, what the first paper covers, and the survey planned next.',
    slugs: [
      'why-im-researching-romantic-attraction-to-ai',
      'inside-paper-one-ai-attachment-and-attraction',
      'planning-paper-two-from-hypotheses-to-data'
    ]
  },
  {
    name: 'Building DevFoundy',
    about: 'How the studio started, what it makes, and what it costs to keep going.',
    slugs: [
      'why-i-started-devfoundy',
      'why-i-build-things-nobody-asked-for',
      'rebuilding-devfoundy-academy-a-new-chapter-in-learning',
      'the-hidden-cost-of-building-everything'
    ]
  },
  {
    name: 'Games I think about',
    about: 'Short notes on the small decisions that make a game easier to enjoy.',
    slugs: [
      'why-driving-games-appeal-to-me',
      'a-game-s-sound-settings-deserve-their-own-attention',
      'i-d-like-to-turn-subtitles-on-before-the-story-starts',
      'the-option-to-pause',
      'what-makes-me-curious-about-an-indie-game',
      'sometimes-the-menu-is-the-hardest-part-of-starting-a-game'
    ]
  }
];

/* Only for posts that are really about the product, not for passing mentions. */
const PRODUCTS = {
  stagewrite: {
    name: 'StageWrite Studio',
    about: 'Turn a musical idea into chord progressions and arrangements.',
    action: 'Open StageWrite Studio',
    url: 'https://stagewrite.is-local.org/'
  },
  foundycanvas: {
    name: 'FoundyCanvas',
    about: 'A free visual workspace for ideas, mind maps and project plans.',
    action: 'Open FoundyCanvas',
    url: 'https://foundycanvas.is-a-fullstack.dev/app/'
  },
  academy: {
    name: 'DevFoundy Academy',
    about: 'Free courses with lessons and exercises you can take at your own pace.',
    action: 'Open the Academy',
    url: 'https://devfoundyacadamy.is-cool.dev/'
  },
  sleeve: {
    name: 'Sleeve',
    about: 'Discover music, rate songs and albums, and keep a listening journal.',
    action: 'Open Sleeve',
    url: 'https://sleeve.is-local.org/'
  },
  kineticform: {
    name: 'KineticForm',
    about: 'Plan your workouts, log each set, and follow your progress.',
    action: 'Open KineticForm',
    url: 'https://kineticform.is-cool.dev/'
  }
};
const TRY_IT = {
  'making-space-for-musical-ideas': 'stagewrite',
  'foundycanvas-building-a-workspace-id-actually-use': 'foundycanvas',
  'rebuilding-devfoundy-academy-a-new-chapter-in-learning': 'academy',
  'why-i-build-things-nobody-asked-for': 'sleeve',
  'from-playing-games-to-designing-one': 'kineticform',
  'learning-to-code-when-you-already-have-an-idea': 'kineticform'
};

/*
 * Two hand-picked posts each. A post missing from this list falls back to the
 * newest others in its category. Posts in the same series are listed separately.
 */
const RELATED = {
  'the-future-of-software-engineering-beyond-writing-code': ['ai-is-changing-programming-what-does-it-mean-to-be-a-developer', 'keep-ai-generated-code-understandable'],
  'three-hours-one-song-practice-makes-perfect': ['what-ive-been-listening-to-lately', 'a-creative-constraint-can-be-a-good-starting-point'],
  'the-hidden-cost-of-building-everything': ['a-mind-full-of-ideas-but-never-enough-time', 'build-a-smaller-first-version'],
  'rebuilding-devfoundy-academy-a-new-chapter-in-learning': ['what-i-wish-a-free-programming-course-included', 'learning-to-code-when-you-already-have-an-idea'],
  'the-moments-we-dont-plan-for': ['does-school-actually-prepare-us-for-the-real-world', 'things-i-have-strong-opinions-about-for-no-reason'],
  'beyond-development-learning-the-business-of-making-games': ['why-i-want-to-try-game-development-again', 'what-makes-me-curious-about-an-indie-game'],
  'foundycanvas-building-a-workspace-id-actually-use': ['a-mind-full-of-ideas-but-never-enough-time', 'build-a-smaller-first-version'],
  'beyond-personal-projects-building-something-bigger': ['from-playing-games-to-designing-one', 'why-i-want-to-try-game-development-again'],
  'why-i-build-things-nobody-asked-for': ['please-let-me-see-the-price-before-i-get-invested', 'i-want-my-work-to-be-able-to-leave-an-app'],
  'why-im-slowing-down-on-blogging-but-not-stopping': ['a-note-doesn-t-need-to-become-a-finished-article', 'i-don-t-want-a-streak-to-decide-whether-i-enjoy-something'],
  'why-im-starting-to-enjoy-writing-research-papers': ['why-im-researching-romantic-attraction-to-ai', 'inside-paper-one-ai-attachment-and-attraction'],
  'why-im-researching-romantic-attraction-to-ai': ['why-im-starting-to-enjoy-writing-research-papers', 'the-future-of-software-engineering-beyond-writing-code'],
  'inside-paper-one-ai-attachment-and-attraction': ['why-im-starting-to-enjoy-writing-research-papers', 'ai-is-changing-programming-what-does-it-mean-to-be-a-developer'],
  'planning-paper-two-from-hypotheses-to-data': ['why-im-starting-to-enjoy-writing-research-papers', 'does-school-actually-prepare-us-for-the-real-world'],
  'a-mind-full-of-ideas-but-never-enough-time': ['build-a-smaller-first-version', 'foundycanvas-building-a-workspace-id-actually-use'],
  'does-school-actually-prepare-us-for-the-real-world': ['learning-to-code-when-you-already-have-an-idea', 'why-im-starting-to-enjoy-writing-research-papers'],
  'from-playing-games-to-designing-one': ['why-i-want-to-try-game-development-again', 'learning-to-code-when-you-already-have-an-idea'],
  'things-i-have-strong-opinions-about-for-no-reason': ['what-ive-been-listening-to-lately', 'the-moments-we-dont-plan-for'],
  'what-ive-been-listening-to-lately': ['three-hours-one-song-practice-makes-perfect', 'making-space-for-musical-ideas'],
  'learning-to-code-when-you-already-have-an-idea': ['from-playing-games-to-designing-one', 'keep-ai-generated-code-understandable'],
  'what-i-want-a-website-to-feel-like': ['choosing-colours-beyond-the-first-screenshot', 'test-the-task-not-just-the-page'],
  'why-i-want-to-try-game-development-again': ['from-playing-games-to-designing-one', 'what-makes-me-curious-about-an-indie-game'],
  'chess-video-games-and-the-art-of-thinking-ahead': ['from-playing-games-to-designing-one', 'why-driving-games-appeal-to-me'],
  'ai-is-changing-programming-what-does-it-mean-to-be-a-developer': ['the-future-of-software-engineering-beyond-writing-code', 'keep-ai-generated-code-understandable'],
  'why-i-love-computer-science-ui-ux-and-web-design': ['from-playing-games-to-designing-one', 'what-i-want-a-website-to-feel-like'],
  '7-signs-your-website-needs-an-upgrade': ['test-the-task-not-just-the-page', 'what-i-want-a-website-to-feel-like'],
  'test-the-task-not-just-the-page': ['7-signs-your-website-needs-an-upgrade', 'a-website-should-let-me-use-the-keyboard-too'],
  'keep-ai-generated-code-understandable': ['ai-is-changing-programming-what-does-it-mean-to-be-a-developer', 'when-code-is-worth-reusing'],
  'making-space-for-musical-ideas': ['a-creative-constraint-can-be-a-good-starting-point', 'undo-makes-me-more-willing-to-experiment'],
  'build-a-smaller-first-version': ['a-demo-tells-me-more-than-a-feature-list', 'foundycanvas-building-a-workspace-id-actually-use'],
  'when-code-is-worth-reusing': ['a-readme-is-my-first-conversation-with-a-project', 'keep-ai-generated-code-understandable'],
  'why-i-started-devfoundy': ['when-code-is-worth-reusing', 'build-a-smaller-first-version'],
  'a-note-doesn-t-need-to-become-a-finished-article': ['why-im-slowing-down-on-blogging-but-not-stopping', 'i-m-comfortable-having-more-than-one-interest'],
  'i-d-like-some-choice-about-when-software-updates': ['tell-me-what-s-changed-in-words-i-can-use', 'when-notifications-become-background-noise'],
  'choosing-colours-beyond-the-first-screenshot': ['what-i-want-a-website-to-feel-like', 'naming-things-is-part-of-designing-them'],
  'where-is-my-work-actually-being-saved': ['i-want-my-work-to-be-able-to-leave-an-app', 'undo-makes-me-more-willing-to-experiment'],
  'a-website-should-let-me-use-the-keyboard-too': ['test-the-task-not-just-the-page', 'i-d-like-to-turn-subtitles-on-before-the-story-starts'],
  'when-i-don-t-understand-a-technical-word': ['a-readme-is-my-first-conversation-with-a-project', 'learning-to-code-when-you-already-have-an-idea'],
  'tell-me-what-s-changed-in-words-i-can-use': ['i-d-like-some-choice-about-when-software-updates', 'naming-things-is-part-of-designing-them'],
  'describe-the-bug-before-trying-to-fix-it': ['an-error-message-should-give-me-a-next-step', 'keep-ai-generated-code-understandable'],
  'the-part-of-apis-that-interests-me': ['i-want-my-work-to-be-able-to-leave-an-app', 'when-i-don-t-understand-a-technical-word'],
  'a-readme-is-my-first-conversation-with-a-project': ['when-code-is-worth-reusing', 'when-i-don-t-understand-a-technical-word'],
  'i-m-comfortable-having-more-than-one-interest': ['why-i-love-computer-science-ui-ux-and-web-design', 'a-mind-full-of-ideas-but-never-enough-time'],
  'the-technology-behind-a-performance-interests-me-too': ['three-hours-one-song-practice-makes-perfect', 'making-space-for-musical-ideas'],
  'a-creative-constraint-can-be-a-good-starting-point': ['making-space-for-musical-ideas', 'build-a-smaller-first-version'],
  'i-don-t-want-a-streak-to-decide-whether-i-enjoy-something': ['when-notifications-become-background-noise', 'a-note-doesn-t-need-to-become-a-finished-article'],
  'sometimes-the-menu-is-the-hardest-part-of-starting-a-game': ['the-first-screen-of-an-empty-app', 'naming-things-is-part-of-designing-them'],
  'what-makes-me-curious-about-an-indie-game': ['why-i-want-to-try-game-development-again', 'chess-video-games-and-the-art-of-thinking-ahead'],
  'the-option-to-pause': ['i-don-t-want-a-streak-to-decide-whether-i-enjoy-something', 'i-d-like-some-choice-about-when-software-updates'],
  'i-d-like-to-turn-subtitles-on-before-the-story-starts': ['a-website-should-let-me-use-the-keyboard-too', 'the-technology-behind-a-performance-interests-me-too'],
  'a-game-s-sound-settings-deserve-their-own-attention': ['the-technology-behind-a-performance-interests-me-too', 'a-website-should-let-me-use-the-keyboard-too'],
  'why-driving-games-appeal-to-me': ['chess-video-games-and-the-art-of-thinking-ahead', 'things-i-have-strong-opinions-about-for-no-reason'],
  'why-i-want-to-try-a-tool-before-making-an-account': ['a-demo-tells-me-more-than-a-feature-list', 'please-let-me-see-the-price-before-i-get-invested'],
  'when-notifications-become-background-noise': ['i-d-like-some-choice-about-when-software-updates', 'i-don-t-want-a-streak-to-decide-whether-i-enjoy-something'],
  'please-let-me-see-the-price-before-i-get-invested': ['why-i-want-to-try-a-tool-before-making-an-account', 'why-i-build-things-nobody-asked-for'],
  'undo-makes-me-more-willing-to-experiment': ['where-is-my-work-actually-being-saved', 'i-want-my-work-to-be-able-to-leave-an-app'],
  'i-want-my-work-to-be-able-to-leave-an-app': ['where-is-my-work-actually-being-saved', 'the-part-of-apis-that-interests-me'],
  'the-first-screen-of-an-empty-app': ['an-error-message-should-give-me-a-next-step', 'sometimes-the-menu-is-the-hardest-part-of-starting-a-game'],
  'an-error-message-should-give-me-a-next-step': ['describe-the-bug-before-trying-to-fix-it', 'the-first-screen-of-an-empty-app'],
  'naming-things-is-part-of-designing-them': ['tell-me-what-s-changed-in-words-i-can-use', 'a-readme-is-my-first-conversation-with-a-project'],
  'a-demo-tells-me-more-than-a-feature-list': ['why-i-want-to-try-a-tool-before-making-an-account', 'the-first-screen-of-an-empty-app'],
  'what-i-wish-a-free-programming-course-included': ['learning-to-code-when-you-already-have-an-idea', 'rebuilding-devfoundy-academy-a-new-chapter-in-learning'],
  'do-i-even-need-a-logo-yet': ['naming-things-is-part-of-designing-them', 'random-colours-probably-too-random'],
  'the-learn-everything-plan': ['learning-to-code-when-you-already-have-an-idea', 'maybe-just-put-everything-on-one-website'],
  'random-colours-probably-too-random': ['choosing-colours-beyond-the-first-screenshot', 'do-i-even-need-a-logo-yet'],
  'is-this-an-app-or-just-a-list-of-links': ['maybe-just-put-everything-on-one-website', 'when-code-is-worth-reusing'],
  'a-game-idea-without-much-of-a-game': ['why-i-want-to-try-game-development-again', 'from-playing-games-to-designing-one'],
  'maybe-just-put-everything-on-one-website': ['is-this-an-app-or-just-a-list-of-links', 'why-i-started-devfoundy']
};

/* The labels authors use, grouped into the categories readers filter by. */
const CATEGORY_GROUPS = {
  'Design & development': 'Development', 'Developer resources': 'Development',
  'Interface details': 'Development', 'Learning & resources': 'Development',
  'Learning development': 'Development', 'My developer journey': 'Development',
  'Technology & creativity': 'Development', 'Using software': 'Development',
  'Web development': 'Development', 'Building with AI': 'Development',
  'Creative tools': 'Development',
  'Building in public': 'Projects', 'Founder journal': 'Projects',
  'Product thoughts': 'Projects', 'Project journal': 'Projects',
  'Game design': 'Games', 'Games & creativity': 'Games', 'Games & interests': 'Games',
  'Music & creativity': 'Music', 'Music & personal life': 'Music',
  'Digital life': 'Personal', 'Personal thoughts': 'Personal'
};
const OLD_NOTEBOOK = 'Old notebook';

/* ---------- helpers ---------- */

const fail = message => { console.error(`build-journal: ${message}`); process.exit(1); };
const read = path => readFileSync(join(ROOT, path), 'utf8');
const decode = text => text
  .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
  .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const open = name => `<!-- journal:${name}:start -->`;
const close = name => `<!-- journal:${name}:end -->`;
const block = (name, content) => `${open(name)}${content}${close(name)}`;

function strip(html, name) {
  const from = html.indexOf(open(name));
  if (from < 0) return html;
  const to = html.indexOf(close(name), from);
  if (to < 0) fail(`missing ${close(name)}`);
  return html.slice(0, from) + html.slice(to + close(name).length);
}

/* Insert before an anchor that must occur exactly once. */
function insertBefore(html, anchor, content, file) {
  const at = html.indexOf(anchor);
  if (at < 0 || html.indexOf(anchor, at + 1) >= 0) fail(`${file}: expected exactly one ${anchor}`);
  return html.slice(0, at) + content + html.slice(at);
}

const pageUrl = path => SITE + path.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');

function setCanonical(html, path) {
  const tag = `<link rel="canonical" href="${pageUrl(path)}">`;
  const existing = /<link rel="canonical"[^>]*>/;
  html = existing.test(html) ? html.replace(existing, tag) : html.replace('<title>', `${tag}<title>`);
  return html.replace(/(<meta property="og:url" content=")[^"]*/, `$1${pageUrl(path)}`);
}

const outputs = [];
function output(path, content) {
  const changed = !existsSync(join(ROOT, path)) || read(path) !== content;
  outputs.push({ path, content, changed });
}

/* ---------- read the posts ---------- */

const journalSource = read('journal.html');
const posts = [];
for (const [, card] of journalSource.matchAll(/<article class="blog-post published-post">([\s\S]*?)<\/article>/g)) {
  const match = card.match(/<div class="blog-meta"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/div><h2><a href="blog\/([^"]+)\.html">([\s\S]*?)<\/a><\/h2><p>([\s\S]*?)<\/p>/);
  if (!match) fail(`could not read this card in journal.html:\n${card.slice(0, 300)}`);
  const [, label, date, slug, title, dek] = match;
  const time = Date.parse(`${date} UTC`);
  if (Number.isNaN(time)) fail(`${slug}: "${date}" is not a date`);
  if (posts.some(post => post.slug === slug)) fail(`${slug} has two cards in journal.html`);
  const path = `blog/${slug}.html`;
  if (!existsSync(join(ROOT, path))) fail(`journal.html links to ${path}, which does not exist`);
  let html = read(path);
  for (const name of ['head', 'series', 'next']) html = strip(html, name);
  if (!html.includes(date)) fail(`${path} does not show the date in its card (${date})`);
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  const words = main.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const rawCategory = decode(label.trim());
  const category = CATEGORY_GROUPS[rawCategory] || rawCategory;
  posts.push({ slug, path, date, time, title, dek, html, category, old: category === OLD_NOTEBOOK, notebook: category === OLD_NOTEBOOK || words < NOTEBOOK_WORDS });
}
posts.sort((a, b) => b.time - a.time);
const bySlug = new Map(posts.map(post => [post.slug, post]));
const find = slug => bySlug.get(slug) || fail(`unknown post "${slug}"`);
for (const file of readdirSync(join(ROOT, 'blog'))) {
  if (file.endsWith('.html') && !bySlug.has(file.slice(0, -5))) fail(`blog/${file} has no card in journal.html`);
}

const seriesOf = slug => SERIES.find(series => series.slugs.includes(slug));

function relatedTo(post) {
  if (RELATED[post.slug]) return RELATED[post.slug].map(find);
  const taken = new Set([post.slug, ...(seriesOf(post.slug)?.slugs || [])]);
  const others = posts.filter(other => !taken.has(other.slug));
  return [...others.filter(other => other.category === post.category), ...others].slice(0, 2);
}

/* ---------- posts ---------- */

/* Previous/next follows the journal, except that series parts published on the same day run in reading order. */
const sequence = [...posts];
for (const { slugs } of SERIES) {
  for (const time of new Set(slugs.map(slug => find(slug).time))) {
    const sameDay = slugs.map(find).filter(post => post.time === time);
    const places = sameDay.map(post => posts.indexOf(post)).sort((a, b) => b - a);
    sameDay.forEach((post, index) => { sequence[places[index]] = post; });
  }
}

const meta = post => `<span>${escape(post.category)}</span> <span>${post.date}</span>`;

posts.forEach(post => {
  let html = setCanonical(post.html, post.path);

  const usesTranslations = html.includes('assets/site-language.js');
  const player = '<link rel="stylesheet" href="../assets/music-player.css?v=1"><script src="../assets/music/tracks.js?v=1" defer></script><script src="../assets/music-player.js?v=1" defer></script>';
  const head = player + '<link rel="alternate" type="application/rss+xml" title="The DevFoundy journal" href="../feed.xml">'
    + `<link rel="stylesheet" href="../assets/journal.css?v=${VERSION.css}">`
    + (usesTranslations ? `<script src="../assets/journal-translations.js?v=${VERSION.translations}" defer></script>` : '');
  html = insertBefore(html, usesTranslations ? '<link rel="stylesheet" href="../assets/site-language.css' : '</head>', block('head', head), post.path);

  const series = seriesOf(post.slug);
  if (series) {
    const position = series.slugs.indexOf(post.slug) + 1;
    html = insertBefore(html, '<div class="article-body">', block('series',
      `<p class="post-series-label"><span>Series</span> <a href="#post-series">${series.name}</a> <span>${position} of ${series.slugs.length}</span></p>`), post.path);
  }

  const parts = [];
  const product = PRODUCTS[TRY_IT[post.slug]];
  if (product) {
    parts.push(`<section class="post-try" aria-labelledby="post-try-title"><div><p class="post-label">Try it</p><h2 id="post-try-title">${product.name}</h2><p>${product.about}</p></div><a class="post-try-link" href="${product.url}"><span>${product.action}</span> <span aria-hidden="true">↗</span></a></section>`);
  }
  if (series) {
    const items = series.slugs.map(find).map(item => item === post
      ? `<li aria-current="page"><span>${item.title}</span> <small>This post</small></li>`
      : `<li><a href="${item.slug}.html">${item.title}</a></li>`).join('');
    parts.push(`<section class="post-series" id="post-series" aria-labelledby="post-series-title"><p class="post-label">Series</p><h2 id="post-series-title">${series.name}</h2><ol>${items}</ol></section>`);
  }
  const related = relatedTo(post);
  if (related.length !== 2 || related.includes(post) || related[0] === related[1]) fail(`${post.slug} needs two different related posts`);
  parts.push(`<section class="post-related" aria-labelledby="post-related-title"><h2 id="post-related-title">Read next</h2><ul>${related.map(item =>
    `<li><p class="post-label">${meta(item)}</p><h3><a href="${item.slug}.html">${item.title}</a></h3><p>${item.dek}</p></li>`).join('')}</ul></section>`);
  const place = sequence.indexOf(post);
  const older = sequence[place + 1];
  const newer = sequence[place - 1];
  parts.push(`<nav class="post-order" aria-label="Previous and next posts">${[
    older && `<a class="post-previous" rel="prev" href="${older.slug}.html"><span class="post-label">Previous post</span> <span>${older.title}</span></a>`,
    newer && `<a class="post-following" rel="next" href="${newer.slug}.html"><span class="post-label">Next post</span> <span>${newer.title}</span></a>`
  ].filter(Boolean).join('')}</nav>`);
  html = insertBefore(html, '<nav class="article-footer"', block('next', `<div class="post-next">${parts.join('')}</div>`), post.path);
  output(post.path, html);
});

/* ---------- journal page ---------- */

const card = post => `<article class="blog-post published-post"><div class="blog-meta"><span>${escape(post.category)}</span><span>${post.date}</span></div><h2><a href="blog/${post.slug}.html">${post.title}</a></h2><p>${post.dek}</p><a class="text-link" href="blog/${post.slug}.html">Read the article <span aria-hidden="true">↗</span></a></article>`;
const grid = list => list.map(card).join('\n');
const articles = posts.filter(post => !post.notebook);
const shortNotes = posts.filter(post => post.notebook && !post.old);
const oldNotes = posts.filter(post => post.old);

const startSection = `<section class="journal-start" aria-labelledby="journal-start-title"><h2 id="journal-start-title">Best places to start</h2><ol>${START_HERE.map(({ slug, reason }) => {
  const post = find(slug);
  return `<li><p class="post-label">${reason}</p><h3><a href="blog/${slug}.html">${post.title}</a></h3><p>${post.dek}</p></li>`;
}).join('')}</ol></section>`;
const seriesSection = `<section class="journal-series" aria-labelledby="journal-series-title"><h2 id="journal-series-title">Read a series</h2><div class="journal-series-list">${SERIES.map(series =>
  `<div><h3>${series.name}</h3><p>${series.about}</p><ol>${series.slugs.map(slug => `<li><a href="blog/${slug}.html">${find(slug).title}</a></li>`).join('')}</ol></div>`).join('')}</div></section>`;

const archive = `<div class="journal-views"><div class="journal-switch" role="group" aria-label="Journal views"><a href="#articles" data-view="articles"><span>Articles</span> <span class="journal-count">${articles.length}</span></a><a href="#notebook" data-view="notebook"><span>Notebook</span> <span class="journal-count">${shortNotes.length + oldNotes.length}</span></a></div><a class="journal-feed" href="feed.xml">RSS feed</a></div>
<section class="journal-view" id="articles" aria-labelledby="articles-title"><h2 class="notebook-heading" id="articles-title">Articles</h2><div class="blog-grid" id="journal-grid">${grid(articles)}</div></section>
<section class="journal-view notebook-archive" id="notebook" aria-labelledby="notebook-title"><h2 class="notebook-heading" id="notebook-title">Notebook</h2><p class="notebook-intro">Short notes and unfinished thoughts. Most take about two minutes to read.</p><div class="notebook-group"><div class="blog-grid notebook-grid">${grid(shortNotes)}</div></div><div class="notebook-group"><h3 class="notebook-subheading">Old notebook</h3><p class="notebook-intro">A little history of what Kenta wrote before getting into development.</p><div class="blog-grid notebook-grid">${grid(oldNotes)}</div></div></section>`;

let journal = setCanonical(journalSource, 'journal.html');
for (const name of ['head', 'start']) journal = strip(journal, name);
journal = insertBefore(journal, '</head>', block('head', '<link rel="alternate" type="application/rss+xml" title="The DevFoundy journal" href="feed.xml">'), 'journal.html');
journal = insertBefore(journal, '<section class="journal-list"', block('start', startSection + seriesSection), 'journal.html');
if (!journal.includes(open('archive'))) fail('journal.html has lost its journal:archive markers');
journal = insertBefore(strip(journal.replace(open('archive'), `<!-- journal:here -->${open('archive')}`), 'archive'), '<!-- journal:here -->', block('archive', archive), 'journal.html').replace('<!-- journal:here -->', '');
output('journal.html', journal);

/* ---------- sitemap and feed ---------- */

const pages = readdirSync(ROOT)
  .filter(file => file.endsWith('.html') && !NOT_PUBLIC.has(file) && !/<meta name="robots" content="[^"]*noindex/.test(read(file)))
  .sort((a, b) => (b === 'index.html') - (a === 'index.html') || a.localeCompare(b));
output('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pages, ...posts.map(post => post.path)].map(path => `  <url><loc>${escape(pageUrl(path))}</loc></url>`).join('\n')}
</urlset>
`);

const rfc822 = time => new Date(time).toUTCString();
output('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>The DevFoundy journal</title>
    <link>${pageUrl('journal.html')}</link>
    <description>Project updates, ideas, and the things Kenta learns while building DevFoundy.</description>
    <language>en</language>
    <lastBuildDate>${rfc822(posts[0].time)}</lastBuildDate>
    <atom:link href="${SITE}feed.xml" rel="self" type="application/rss+xml"/>
${posts.slice(0, FEED_LENGTH).map(post => `    <item>
      <title>${escape(decode(post.title))}</title>
      <link>${pageUrl(post.path)}</link>
      <guid isPermaLink="true">${pageUrl(post.path)}</guid>
      <pubDate>${rfc822(post.time)}</pubDate>
      <category>${escape(post.category)}</category>
      <description>${escape(decode(post.dek))}</description>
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
    if (!known.has(target) && !existsSync(join(ROOT, target))) fail(`${path} links to ${href}, which does not exist`);
    if (hash && target === path && !content.includes(`id="${hash}"`)) fail(`${path} links to #${hash}, which is not on the page`);
  }
}

const changed = outputs.filter(item => item.changed);
if (!CHECK) for (const { path, content } of changed) writeFileSync(join(ROOT, path), content);
console.log(`${posts.length} posts: ${articles.length} articles, ${shortNotes.length} short notes, ${oldNotes.length} old notebook entries. ${pages.length + posts.length} sitemap URLs.`);
console.log(`${changed.length} of ${outputs.length} files ${CHECK ? 'are out of date' : 'updated'}.`);
if (CHECK && changed.length) process.exit(1);

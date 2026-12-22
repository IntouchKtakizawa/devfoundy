/*
 * assets/search.json, the index the command palette loads when it first opens.
 *
 * Each entry: g group, t title, s second line, d description, k extra search
 * words, u address, x status, i picture, c picture field. Japanese for t, s and
 * d sits beside them as tj, sj and dj. An address with ":" is another site;
 * "do:" runs an action in palette.js. Everything else is from the site root,
 * written without ".html" as the live host serves it.
 *
 * Japanese comes from the page dictionaries, so a title reads the same here as
 * on its page. assets/i18n/palette.json covers what only the palette says.
 */
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { bare, read, ROOT } from '../lib.mjs';
import { PRODUCTS } from '../products.mjs';

const ACADEMY = 'https://devfoundyacadamy.is-cool.dev/';

/* [title, address, extra words]. The anchors are ones the pages promise to keep. */
const PAGES = [
  ['All products', 'projects.html', 'projects catalogue apps プロジェクト'],
  ['Journal', 'journal.html', 'blog posts writing notes ブログ 記事'],
  ['Music', 'music.html', 'tracks songs player metal rock 音楽 曲'],
  ['My story', 'my-story.html', 'about kenta takizawa founder 自己紹介 プロフィール'],
  ['Changelog', 'changelog.html', 'releases updates versions news 更新'],
  ['Resources', 'resources.html', 'cheat sheets references free learn 資料'],
  ['Contact', 'contact.html', 'email message hello get in touch メール 連絡'],
  ['Home', 'index.html', 'start front page トップ']
];
const SECTIONS = [
  ['Website services', 'index.html#services', 'hire custom site build design freelance 制作 依頼'],
  ['Start a website project', 'contact.html?topic=website', 'new website quote hire 制作 依頼 相談'],
  ['Ask for website fixes', 'contact.html?topic=fixes', 'repair improve broken mobile 修正 改善'],
  ['Report a bug', 'contact.html?topic=bug', 'problem error issue broken 不具合 バグ'],
  ['Give feedback on a product', 'contact.html?topic=feedback', 'idea suggestion review 意見 感想'],
  ['Frequently asked questions', 'index.html#faq', 'faq cost price help 料金 質問'],
  ['Support DevFoundy', 'index.html#support', 'community star github 応援'],
  ['Free courses', 'resources.html#free-courses', 'learn lessons workbook 学習'],
  ['HTML cheat sheet', 'resources.html#html', 'reference tags elements 早見表'],
  ['CSS cheat sheet', 'resources.html#css', 'reference styles layout flexbox grid 早見表'],
  ['Git cheat sheet', 'resources.html#git', 'reference commands commit branch 早見表'],
  ['Python if statement cheat sheet', 'python-if-cheat-sheet.html', 'reference conditions elif else 早見表'],
  ['Short notes from the journal', 'journal.html#notebook', 'notebook ノート']
];
const COURSES = [
  ['Python for Beginners', '#/course/python-for-beginners', 'programming code'],
  ['HTML and CSS Foundations', '#/course/html-css-foundations', 'web design website'],
  ['Introduction to Artificial Intelligence', '#/course/intro-to-ai', 'ai machine learning'],
  ['AI-Assisted Software Development', '#/course/ai-assisted-development', 'ai prompts coding']
];
const ACTIONS = [
  ['Switch theme', 'do:theme', 'dark light mode appearance ダーク ライト テーマ'],
  ['Switch language', 'do:language', 'japanese english nihongo 日本語 英語 言語'],
  ['Copy email address', 'do:email', 'mail contact メール 連絡']
];

const json = path => existsSync(join(ROOT, path)) ? JSON.parse(read(path)) : {};
const collapse = text => text.replace(/\s+/g, ' ').trim();
const plain = html => collapse(html.replace(/<[^>]+>/g, ''))
  .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

function dictionary() {
  const files = readdirSync(join(ROOT, 'assets/i18n'), { recursive: true }).map(String)
    .filter(f => f.endsWith('.json') && !f.startsWith('blog') && !['common.json', 'palette.json'].includes(f)).sort();
  /* Later ones win: a string shared by every page beats a page's own wording. */
  return Object.assign({}, json('assets/i18n/palette.json'), ...files.map(f => json(`assets/i18n/${f}`)), json('assets/i18n/common.json'));
}

function posts(shared) {
  return readdirSync(join(ROOT, 'blog')).filter(f => f.endsWith('.html')).map(file => {
    const html = read(`blog/${file}`);
    const ja = { ...shared, ...json(`assets/i18n/blog/${file.slice(0, -5)}.json`) };
    const title = plain(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '');
    const about = plain(html.match(/<meta name="description" content="([^"]*)"/)?.[1] || '');
    const published = html.match(/<time[^>]*datetime="(\d{4}-\d\d-\d\d)/)?.[1] || '';
    return { g: 'journal', t: title, tj: ja[title], d: about, dj: ja[about], u: `blog/${file}`, on: published };
  }).filter(p => p.t).sort((a, b) => b.on.localeCompare(a.on) || a.u.localeCompare(b.u));
}

export function pages() {
  const ja = dictionary();
  const entry = (g, t, u, k, more) => ({ g, t, tj: ja[t], u, k, ...more });
  const items = [
    ...PRODUCTS.map(p => entry('products', p.name, `products/${p.slug}.html`, [p.short, p.slug, ...p.stack].join(' '), {
      s: p.kind, sj: ja[p.kind], d: p.tagline, dj: ja[p.tagline], x: p.status,
      i: p.print && `assets/prints/${p.print}`, c: p.tint, core: p.core ? 1 : undefined
    })),
    ...PAGES.map(([t, u, k]) => entry('pages', t, u, k, { core: 1 })),
    ...SECTIONS.map(([t, u, k]) => entry('pages', t, u, k)),
    ...posts(ja),
    ...COURSES.map(([t, u, k]) => entry('courses', t, ACADEMY + u, `academy course ${k} コース 講座`)),
    entry('courses', 'Browse every course in the Academy', ACADEMY, 'devfoundy academy courses learn アカデミー コース'),
    ...ACTIONS.map(([t, u, k]) => entry('actions', t, u, k, { core: 1 })),
    /* Products that show a "before you continue" dialog keep it: their entry leads to the product page only. */
    ...PRODUCTS.filter(p => p.links.live && !p.links.warn).map(p => ({
      g: 'open', t: `Open ${p.name}`, tj: `${ja[p.name] || p.name}を開く`, u: p.links.live, k: `launch app live start ${p.short} ${p.slug} アプリ`
    }))
  ];
  const address = u => u.replace(/^[\w/-]+\.html/, page => bare(page) || './');
  return [{ path: 'assets/search.json', content: `[\n${items.map(item => JSON.stringify({ ...item, u: address(item.u) })).join(',\n')}\n]\n` }];
}

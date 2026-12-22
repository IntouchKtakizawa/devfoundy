/*
 * One page per product, plus the changelog and the Japanese for all of them.
 * Every page is put together from the same few sections. A section with
 * nothing true to say is left out, so a product with little to show gets a
 * short page.
 */
import { date, esc, out, read, right, SITE } from '../lib.mjs';
import { RELEASES, STATUS } from '../products.mjs';
import { COURSES, PATHWAYS, SITE_RELEASES } from '../product-details.mjs';
import { picture, shots } from '../shots.mjs';
import { decode, dictionary, postTitle, t } from './parts/ja.mjs';
import './parts/shot-text.mjs';
import { category, extra, ld, links, media, names, product, products, status } from './parts/media.mjs';

const root = '../';
const ACADEMY = 'https://devfoundyacadamy.is-cool.dev/';
const url = path => SITE + path.replace(/\.html$/, '');

/* ---------- document ---------- */
function document_({ path, title, description, image, css, js, data, tail = '', main }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url(path)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="DevFoundy">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url(path)}">
<meta property="og:image" content="${SITE}${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<!-- df:head css="${css}" js="${js}" -->
<!-- /df:head -->
${[tail, ld(data)].filter(Boolean).join('\n')}
</head>
<body id="top">
<!-- df:header -->
<!-- /df:header -->
<main id="main">
${main}
</main>
<!-- df:footer -->
<!-- /df:footer -->
</body>
</html>
`;
}

const publisher = { '@type': 'Organization', '@id': `${SITE}#org`, name: 'DevFoundy', url: SITE };
const crumbs = items => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url(path) })) });

/* ---------- product page sections ---------- */
const rows = list => `<dl class="rows">${list.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
const section = (cls, id, title, body) => `<section class="page part ${cls}" aria-labelledby="${id}">
  <h2 id="${id}">${esc(title)}</h2>
  <div class="part-body">${body}</div>
</section>`;

function hero(p) {
  const buttons = links(p, { secondary: 'link' });
  return `<header class="page hero">
  <nav class="crumb" aria-label="Breadcrumb"><a href="${root}projects.html">All products</a></nav>
  <h1>${esc(p.name)}</h1>
  <div class="hero-side">
    <p class="lede">${esc(p.tagline)}</p>
    ${buttons.length ? `<div class="actions">${buttons.join('')}</div>` : ''}
    ${p.caveat ? `<p class="no-link">${esc(p.caveat)}</p>` : ''}
    ${p.d.noLink ? `<p class="no-link">${esc(p.d.noLink)}</p>` : ''}
  </div>
</header>`;
}

function stage(p) {
  const [shot] = shots(p.slug);
  const image = media(p, root, { eager: true, sizes: '(min-width: 1360px) 1240px, 92vw' });
  return `<div class="page stage">${shot ? `<a class="zoom" href="${root}assets/shots/${shot.file}" data-zoom data-caption="${esc(shot.caption)}">${image}</a>` : image}</div>`;
}

function overview(p) {
  const facts = [['Status', `${status(p)}<span class="about">${STATUS[p.status].about}</span>`]];
  if (p.version) facts.push(['Version', p.version]);
  if (p.licence) facts.push(['Licence', p.licence]);
  facts.push(['Category', category(p.category)]);
  if (p.stack.length) facts.push(['Built with', `<ul>${p.stack.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`]);
  return `<section class="page overview">
  <p class="lead">${esc(p.d.lead)}</p>
  <dl class="sheet">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
</section>`;
}

function points(p) {
  if (!p.d.points) return '';
  return section('points', 'what', p.d.pointsTitle || 'What it does', `<ul>${p.d.points.map(([h, text]) => `<li><h3>${esc(h)}</h3><p>${esc(text)}</p></li>`).join('')}</ul>`);
}

/* The poster can be played in place; assets/trailer.js swaps in the film on request. */
function trailer(p) {
  if (!p.d.trailer) return '';
  const a = `${root}assets/trailer/stagewrite-trailer`;
  return `<section class="film" id="trailer" aria-labelledby="film">
  <div class="page">
  <h2 id="film">${t('See it in a minute', '1分でわかるStageWrite')}</h2>
  <figure class="trailer" data-trailer data-poster="${root}assets/trailer/stagewrite-showcase-1920.jpg" data-webm="${a}-1080p.webm" data-mp4="${a}-1080p.mp4" data-mp4-small="${a}-720p.mp4" data-label="StageWrite Studio trailer" data-label-ja="StageWrite Studio トレーラー">
  <div class="trailer-frame"><img src="${root}assets/trailer/stagewrite-showcase-1280.jpg" srcset="${root}assets/trailer/stagewrite-showcase-768.jpg 768w, ${root}assets/trailer/stagewrite-showcase-1280.jpg 1280w, ${root}assets/trailer/stagewrite-showcase-1920.jpg 1920w" sizes="(max-width: 1440px) 92vw, 1300px" alt="" width="1920" height="1080" loading="lazy" decoding="async"><button class="trailer-play" type="button"><span class="trailer-play-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4.5v15l13-7.5z"/></svg></span><span class="trailer-label">${t('Play the trailer: 1 minute, with sound', 'トレーラーを再生（1分・音声あり）')}</span></button></div>
  <figcaption><span>A one-minute film made in code with Remotion.</span><a href="${a}-1080p.mp4">Download MP4</a></figcaption>
  </figure>
  </div>
</section>`;
}
t('Finding a midpoint depends on a small server that can be slow to wake and sometimes fails.', '集合場所の検索には小さなサーバーを使っています。起動に時間がかかったり、検索に失敗したりすることがあります。');
t('StageWrite Studio trailer', 'StageWrite Studioのトレーラー');
t('A one-minute film made in code with Remotion.', 'Remotionでコードから制作した1分間の映像です。');
t('Download MP4', 'MP4をダウンロード');

function gallery(p) {
  const wide = shots(p.slug).slice(1), tall = shots(p.slug, 'mobile');
  if (!wide.length && !tall.length) return '';
  const figure = (shot, sizes) => `<figure><a class="zoom shot" href="${root}assets/shots/${shot.file}" data-zoom data-caption="${esc(shot.caption)}">${picture(shot, root, { sizes })}</a><figcaption>${esc(shot.caption)}</figcaption></figure>`;
  return `<section class="page gallery" aria-labelledby="screens">
  <h2 id="screens">Screens</h2>
  ${wide.length ? `<div class="wide" data-count="${Math.min(wide.length, 4)}">${wide.map((s, i) => figure(s, wide.length === 1 || i === 0 && wide.length % 2 ? '(min-width: 1360px) 1280px, 92vw' : '(min-width: 760px) 46vw, 92vw')).join('')}</div>` : ''}
  ${tall.length ? `<div class="tall">${tall.map(s => figure(s, '(min-width: 760px) 300px, 60vw')).join('')}</div>` : ''}
</section>`;
}

function academy(p) {
  if (!p.d.academy) return '';
  const course = c => `<li><a class="pick" href="${ACADEMY}#/course/${c.id}" target="_blank" rel="noopener noreferrer"><span class="pick-kind">${esc(c.kind)}</span><strong>${esc(c.name)}</strong><span class="pick-text">${esc(c.text)}</span>${out}</a></li>`;
  const path = c => `<li><a class="path" href="${ACADEMY}#/paths/${c.id}" target="_blank" rel="noopener noreferrer"><strong>${esc(c.name)}</strong><span>${esc(c.text)}</span>${out}</a></li>`;
  return `<section class="page picks" aria-labelledby="start">
  <div class="picks-head"><h2 id="start">${t('Three good places to start', 'はじめるなら、この3コース')}</h2><p class="lede">${t('Beginner courses that assume nothing. Each has exercises to practise with and ends in a project.', '前提知識のいらない初心者向けコースです。練習問題があり、最後に制作課題に取り組みます。')}</p></div>
  <ul>${COURSES.map(course).join('')}</ul>
</section>
${section('paths', 'pathways', t('Or follow a pathway', '目標から道筋を選ぶ'), `<p class="part-lede">${t('A pathway puts courses in order towards a goal. Some steps are still being written, and the Academy says which.', '目標に向けてコースを順番に並べたものです。まだ執筆中の段階もあり、その場合はAcademyに表示されます。')}</p><ul>${PATHWAYS.map(path).join('')}</ul>`)}
${section('refs', 'references', t('Quick references on this site', 'このサイトの早見表'), `<p class="ref-links"><a class="link" href="${root}resources.html">${t('HTML, CSS and Git cheat sheets', 'HTML・CSS・Gitの早見表')}</a><a class="link" href="${root}python-if-cheat-sheet.html">${t('Python if statement cheat sheet', 'Pythonのif文 早見表')}</a></p>`)}`;
}

function know(p) {
  const { facts, limits } = p.d;
  if (!facts && !limits) return '';
  const less = limits && `<div class="limits"><h3>${facts ? 'Current limits' : ''}</h3>${limits.length > 1 ? `<ul>${limits.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : `<p>${esc(limits[0])}</p>`}</div>`.replace('<h3></h3>', '');
  return section('know', 'know', facts ? 'Good to know' : 'Current limits', `${facts ? rows(facts) : ''}${less || ''}`);
}

const list = notes => notes?.length ? `<ul class="notes">${notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : '';
const time = iso => iso.length === 7
  ? `<time datetime="${iso}">${date(`${iso}-01`).replace(/^\d+ /, '')}</time>`
  : `<time datetime="${iso}">${date(iso)}</time>`;

function history(p) {
  const dated = RELEASES.filter(r => r.slug === p.slug).sort((a, b) => b.date.localeCompare(a.date) || b.version.localeCompare(a.version, 'en', { numeric: true }));
  const u = p.d.undated;
  if (!dated.length && !u) return '';
  const item = (label, when, title, why, notes) => `<li><div class="release-when">${label ? `<strong>${label}</strong>` : ''}<span>${when}</span></div><div><h3>${esc(title)}</h3>${why ? `<p>${esc(why)}</p>` : ''}${list(notes)}</div></li>`;
  return section('history', 'versions', 'Version history', `<ol>${u ? item(u.version || '', u.version ? 'No date recorded' : u.why, u.title, u.version && u.why, u.notes) : ''}${dated.map(r => item(r.version, time(r.date), r.title, '', p.d.notes?.[r.version])).join('')}</ol>
    <a class="link" href="${root}changelog.html">See every release ${right}</a>`);
}

function posts(p) {
  if (!p.d.posts) return '';
  const entries = p.d.posts.map(slug => {
    const html = read(`blog/${slug}.html`);
    const title = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const iso = html.match(/datetime="(\d{4}-\d\d-\d\d)/)?.[1];
    postTitle(decode(title));
    return `<li><a href="${root}blog/${slug}.html"><strong>${title}</strong>${iso ? time(iso) : ''}</a></li>`;
  });
  return section('posts', 'journal', 'From the journal', `<ul>${entries.join('')}</ul>`);
}

function next(p) {
  const i = products.indexOf(p), n = products.length;
  const card = (q, label, rel) => `<a class="turn" rel="${rel}" href="${q.slug}.html">${media(q, root, { decorative: true, sizes: '(min-width: 760px) 44vw, 92vw' })}<span class="turn-label">${label}</span><strong>${esc(q.name)}</strong></a>`;
  return `<nav class="page turns" aria-label="More products">${card(products[(i + n - 1) % n], 'Previous', 'prev')}${card(products[(i + 1) % n], 'Next', 'next')}</nav>`;
}

function structured(p) {
  const { live, source } = p.links, path = `products/${p.slug}.html`, s = p.d.schema;
  const [shot] = shots(p.slug);
  return { '@graph': [
    { ...s, '@id': `${url(path)}#product`, name: p.name, description: p.d.description, url: live && s['@type'] !== 'Course' ? live : url(path), mainEntityOfPage: url(path),
      ...(p.version && { softwareVersion: p.version }), ...(p.licence && { license: `https://spdx.org/licenses/${p.licence === 'GPL-3.0' ? 'GPL-3.0-or-later' : p.licence}.html` }),
      ...(shot && s['@type'] !== 'ResearchProject' && { [/Software|VideoGame/.test(s['@type']) ? 'screenshot' : 'image']: `${SITE}assets/shots/${shot.file}` }),
      ...(s['@type'] === 'SoftwareSourceCode' && { codeRepository: source }), ...(s['@type'] === 'Course' && { provider: publisher }),
      ...(s['@type'] === 'ResearchProject' ? { parentOrganization: publisher } : { publisher }) },
    crumbs([['DevFoundy', ''], ['Products', 'projects.html'], [p.name, path]])
  ] };
}

function productPage(p) {
  const tail = [p.links.warn && extra(root, 'project-warning'), p.d.trailer && extra(root, 'trailer')].filter(Boolean).join('\n');
  return document_({
    path: `products/${p.slug}.html`, title: p.d.title, description: p.d.description, image: `assets/og/${p.slug}.jpg`, css: 'product', js: 'product', data: structured(p), tail,
    main: [hero(p), stage(p), overview(p), points(p), trailer(p), academy(p), gallery(p), know(p), history(p), posts(p), next(p)].filter(Boolean).join('\n')
  });
}

/* ---------- changelog ---------- */
function changelog() {
  const site = t('This website', 'このウェブサイト');
  const all = [
    ...RELEASES.map(r => ({ ...r, name: product(r.slug).name, href: `products/${r.slug}.html`, notes: product(r.slug).d.notes?.[r.version] })),
    ...SITE_RELEASES.map(r => ({ ...r, slug: 'website', name: site }))
  ].sort((a, b) => b.date.localeCompare(a.date) || (a.slug === b.slug ? b.version.localeCompare(a.version, 'en', { numeric: true }) : 0));
  const undated = products.filter(p => p.d.undated);
  const months = [...new Set(all.map(r => r.date.slice(0, 7)))];
  const monthName = m => new Date(`${m}-01T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const notes = r => r.notes?.length ? `<details><summary>${t('What changed', '変更点')}</summary>${list(r.notes)}</details>` : '';
  const entry = r => `<li class="release" id="${r.slug}-${(r.version || 'next').replace(/\./g, '-')}" data-release="${r.slug}">
        <div class="release-head"><h3>${r.href ? `<a href="${r.href}">${esc(r.name)}</a>` : esc(r.name)}${r.version ? ` <span class="v">${r.version}</span>` : ''}</h3>${r.date ? time(r.date) : ''}</div>
        <p class="release-title">${esc(r.title)}</p>${r.why ? `<p class="release-why">${esc(r.why)}</p>` : ''}
        ${notes(r)}
      </li>`;
  const block = (id, title, body, intro = '') => `<section class="month" aria-labelledby="${id}" data-month>
      <div class="month-head"><h2 id="${id}">${title}</h2>${intro}</div>
      <ol>${body}</ol>
    </section>`;
  const options = [...new Map([...all, ...undated.map(p => ({ slug: p.slug, name: p.name }))].map(r => [r.slug, r.name]))];
  const description = t('Every dated release from DevFoundy’s apps, games and this website, with what changed in each one.', 'DevFoundyのアプリ、ゲーム、このウェブサイトの、日付が確認できるすべてのリリースと変更点です。');
  return document_({
    path: 'changelog.html', title: t('Changelog — DevFoundy', '更新履歴 — DevFoundy'), description, image: 'assets/og/changelog.jpg', css: 'changelog', js: 'product',
    data: { '@graph': [{ '@type': 'CollectionPage', '@id': `${url('changelog.html')}#page`, name: 'Changelog', description, url: url('changelog.html'), publisher }, crumbs([['DevFoundy', ''], ['Changelog', 'changelog.html']])] },
    main: `<header class="page log-hero">
  <h1>Changelog</h1>
  <p class="lede">${t('A release is listed here only when the product’s own changelog or repository records it.', 'ここに載せるのは、プロダクト自身の更新履歴やリポジトリに記録があるリリースだけです。')}</p>
  <div class="log-filter" data-log-filter hidden><label for="log-product">${t('Show', '表示')}</label><select class="field" id="log-product"><option value="">${t('Everything', 'すべて')}</option>${options.map(([slug, name]) => `<option value="${slug}">${esc(name)}</option>`).join('')}</select><p class="sr" role="status" data-log-status data-no-i18n></p></div>
</header>
<div class="page log" data-log>
    ${months.map(m => block(`m-${m}`, monthName(m), all.filter(r => r.date.startsWith(m)).map(entry).join('\n      '))).join('\n    ')}
    ${block('undated', t('No dated release', '日付のないもの'), undated.map(p => entry({ ...p.d.undated, slug: p.slug, name: p.name, href: `products/${p.slug}.html` })).join('\n      '), `<p>${t('These are online too, but no release date is written down.', 'こちらも公開中ですが、リリース日の記録がありません。')}</p>`)}
</div>`
  });
}

/* ---------- output ---------- */
const lightbox = ['Close', 'Previous image', 'Next image', '{n} of {total}'];
t('{n} releases shown', '{n}件のリリースを表示中');

export async function pages() {
  const files = [], missing = [];
  const add = (path, html, options) => {
    const d = dictionary(html, { names, ...options });
    missing.push(...d.missing.map(m => `${path}: ${m}`));
    files.push({ path, html }, { path: `assets/i18n/${path.replace(/\.html$/, '.json')}`, content: d.json });
  };
  for (const p of products) add(`products/${p.slug}.html`, productPage(p), { extra: [...lightbox, ...(p.d.trailer ? ['StageWrite Studio trailer'] : [])] });
  add('changelog.html', changelog(), { extra: ['{n} releases shown'] });

  const { catalogue, catalogueConcepts, catalogueStatuses } = await import('../regions/catalogue.mjs');
  const { CATALOGUE_TEXT } = await import('./parts/catalogue-text.mjs');
  const fixed = read('projects.html').replace(/<!-- df:([\w-]+)[\s\S]*?<!-- \/df:\1 -->/g, '');
  const html = fixed.replace('</main>', `${catalogue('projects.html', {})}${catalogueStatuses()}${catalogueConcepts()}</main>`);
  const d = dictionary(html, { names, extra: CATALOGUE_TEXT });
  missing.push(...d.missing.map(m => `projects.html: ${m}`));
  files.push({ path: 'assets/i18n/projects.json', content: d.json });

  if (missing.length) console.warn(`No Japanese yet:\n${[...new Set(missing)].join('\n')}`);
  return files;
}

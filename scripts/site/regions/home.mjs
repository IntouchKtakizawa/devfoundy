/* The generated parts of index.html. Everything else on that page is written by hand. */
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { asset, date, EMAIL, esc, has, out, read, right, ROOT, rootOf, SITE } from '../lib.mjs';
import { bySlug, core, RELEASES, STATUS } from '../products.mjs';
import { SOCIAL } from '../shell.mjs';
import { picture, shots } from '../shots.mjs';
import { TESTIMONIALS } from '../testimonials.mjs';

const DIAL_SIZES = '(max-width: 999px) calc(100vw - 2.5rem), (max-width: 1700px) 54vw, 900px';
const PRINT_SIZE = { 'stagewrite-score-poster.svg': [1440, 810], 'sleeve.svg': [550, 286], 'kinetic.svg': [550, 286] };
const day = iso => `<time datetime="${iso}" data-day data-no-i18n>${date(iso)}</time>`;

/* A real screen when there is one, otherwise the product's print illustration. */
function art(product, root, { shot = shots(product.slug)[0], ...options }) {
  if (shot) return picture(shot, root, options);
  const [width, height] = PRINT_SIZE[product.print] || [1440, 600];
  return `<img src="${root}assets/prints/${product.print}" width="${width}" height="${height}" alt=""${options.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}

/* Files outside assets/css and assets/js, and the first screenshot, which is usually the largest paint. */
export function homeHead(page) {
  const r = rootOf(page);
  const [first] = shots(core[0].slug);
  return [
    first && `<link rel="preload" as="image" href="${r}assets/shots/${first.small}" imagesrcset="${r}assets/shots/${first.small} 720w, ${r}assets/shots/${first.file} ${first.width}w" imagesizes="${DIAL_SIZES}" fetchpriority="high">`,
    ...['trailer', 'play', 'project-warning'].map(n => `<link rel="stylesheet" href="${r}${asset(`assets/${n}.css`)}">`),
    ...['trailer', 'play', 'project-warning'].map(n => `<script src="${r}${asset(`assets/${n}.js`)}" defer></script>`)
  ].filter(Boolean).join('\n');
}

const APP_CATEGORY = { music: 'MultimediaApplication', productivity: 'BusinessApplication', learning: 'EducationalApplication', fitness: 'HealthApplication', games: 'GameApplication' };

export function homeJsonld() {
  const org = `${SITE}#org`;
  const items = core.map((p, i) => ({
    '@type': 'ListItem', position: i + 1,
    item: {
      '@type': p.slug === 'academy' ? 'WebSite' : 'SoftwareApplication',
      name: p.name, description: p.tagline, url: `${SITE}products/${p.slug}`, sameAs: p.links.live,
      ...(p.slug !== 'academy' && { applicationCategory: APP_CATEGORY[p.category], operatingSystem: 'Web browser', ...(p.version && { softwareVersion: p.version }) }),
      publisher: { '@id': org }
    }
  }));
  const graph = [
    { '@type': 'Organization', '@id': org, name: 'DevFoundy', url: SITE, logo: `${SITE}assets/prints/mark.svg`, email: EMAIL, description: 'An independent software studio in Bangkok, run by Kenta Takizawa.', founder: { '@type': 'Person', name: 'Kenta Takizawa' }, sameAs: SOCIAL.filter(s => s.name !== 'Discord').map(s => s.href) },
    { '@type': 'WebSite', name: 'DevFoundy', url: SITE, publisher: { '@id': org }, inLanguage: ['en', 'ja'] },
    { '@type': 'ItemList', name: 'DevFoundy products', itemListElement: items }
  ];
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
}

/* The mark from assets/prints/mark.svg, centred on 0,0 so it turns about its middle. One product per spoke. */
function wheel() {
  const bars = [0, 45, 90, 135].map(a => `<path d="M-3-18h6v36h-6z"${a ? ` transform="rotate(${a})"` : ''}/>`).join('');
  const names = core.map((p, i) => `<text x="17.2" dy=".35em"${i ? ` transform="rotate(${i * 45})"` : ''}>${esc(p.short)}</text>`).join('');
  return `<div class="dial-wheel" aria-hidden="true"><svg viewBox="-24 -24 48 48">${bars}<g class="dial-spoke-names">${names}</g></svg></div>`;
}

export function homeDial(page) {
  const r = rootOf(page);
  const names = core.map((p, i) => `<li><a href="${r}products/${p.slug}.html" data-dial-name${i ? '' : ' class="is-on"'} lang="en" data-no-i18n>${esc(p.short)}</a></li>`).join('\n      ');
  const panels = core.map((p, i) => `<div class="dial-panel${i ? '' : ' is-on'}" id="dial-${p.slug}">
      <figure class="dial-shot tint-${p.tint}">${art(p, r, { sizes: DIAL_SIZES, eager: !i })}</figure>
      <div class="dial-copy">
        <div><h3 lang="en">${esc(p.name)}</h3><p>${esc(p.tagline)}</p></div>
        <div class="dial-do"><a class="btn btn-ink" href="${p.links.live}"${p.links.warn ? ` data-project-warning="${p.links.warn}"` : ''}>${p.links.liveLabel} ${out}</a><a class="link" href="${r}products/${p.slug}.html">Product page</a><span class="dial-state"><span class="status status-${p.status}">${STATUS[p.status].name}</span>${p.version ? `<span data-no-i18n>v${p.version}</span>` : ''}</span></div>
      </div>
    </div>`).join('\n    ');
  return `<div class="dial" data-dial>
  ${wheel()}
  <div class="dial-side">
    <ul class="dial-names" aria-label="Choose a product">
      ${names}
    </ul>
    <div class="dial-panels">
    ${panels}
    </div>
  </div>
</div>`;
}

export function homeReleases(page) {
  const r = rootOf(page);
  const rows = [...RELEASES].sort((a, b) => b.date.localeCompare(a.date) || RELEASES.indexOf(a) - RELEASES.indexOf(b)).slice(0, 5);
  return `<ol class="ships">
${rows.map(x => `  <li><a href="${r}products/${x.slug}.html">${day(x.date)}<span class="ships-name" lang="en"><b>${esc(bySlug[x.slug].name)}</b> <span data-no-i18n>${x.version}</span></span><span class="ships-title">${esc(x.title)}</span>${right}</a></li>`).join('\n')}
</ol>`;
}

/* The code lab, which backs up the sentence beside it and differs from the screen on the dial. */
export function homeAcademy(page) {
  const shot = shots('academy').find(s => /run code/i.test(s.caption));
  return `<a class="school-shot" href="https://devfoundyacadamy.is-cool.dev/" tabindex="-1" aria-hidden="true">${art(bySlug.academy, rootOf(page), { shot, sizes: '(max-width: 899px) calc(100vw - 2.5rem), 56vw', alt: '' })}</a>`;
}

/* Titles and dates come from the posts, Japanese titles from the journal's own dictionary. */
export function homeJournal(page) {
  const r = rootOf(page);
  const meta = (html, name) => html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`))?.[1];
  const ja = has('assets/i18n/journal.json') ? JSON.parse(read('assets/i18n/journal.json')) : {};
  const plain = text => text.replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const posts = readdirSync(join(ROOT, 'blog')).filter(f => f.endsWith('.html')).map(file => {
    const html = read(`blog/${file}`);
    return { file, title: meta(html, 'og:title'), date: meta(html, 'article:published_time') };
  }).filter(p => p.title && p.date).sort((a, b) => b.date.localeCompare(a.date) || a.file.localeCompare(b.file)).slice(0, 3);
  return `<ol class="entries">
${posts.map(p => {
    const title = plain(p.title);
    if (!ja[title]) console.warn(`index.html: no Japanese title for "${title}" in assets/i18n/journal.json`);
    return `  <li><a href="${r}blog/${p.file}"><h3 data-no-i18n${ja[title] ? ` data-ja="${esc(ja[title])}"` : ''}>${esc(title)}</h3>${day(p.date.slice(0, 10))}</a></li>`;
  }).join('\n')}
</ol>`;
}

export function homeSocial() {
  return `<ul class="follow-list">${SOCIAL.map(s => `<li><a href="${s.href}" target="_blank" rel="noopener noreferrer" lang="en">${s.name} ${out}</a></li>`).join('')}</ul>`;
}

export function testimonials(page) {
  const ask = `<a class="link" href="${rootOf(page)}contact.html?topic=feedback">Tell me how it went</a>`;
  if (!TESTIMONIALS.length) {
    return `<div class="ask"><h2 id="feedback-title">Used something I built?</h2><p>I’d like to hear what worked, what broke and what you expected instead.</p>${ask}</div>`;
  }
  return `<div class="ask"><h2 id="feedback-title">What people have said</h2><ul class="quotes">${TESTIMONIALS.map(t => `<li><figure><blockquote data-no-i18n>${esc(t.quote)}</blockquote><figcaption data-no-i18n>${esc(t.name)}, ${esc(t.about)}, ${day(t.date)}</figcaption></figure></li>`).join('')}</ul>${ask}</div>`;
}

/*
 * What search engines and link previews read: canonical address, sharing tags
 * and the structured-data pieces more than one page uses.
 *
 * Sharing images are assets/og/<name>.jpg, 1200 by 630. scripts/og-images.mjs
 * draws them, and WEBSITE.md says when to run it.
 */
import { esc, has, pageUrl, SITE } from './lib.mjs';
import { PRODUCTS } from './products.mjs';

const ALT = {
  default: 'DevFoundy, an independent software studio in Bangkok, beside the orange asterisk mark',
  journal: 'The DevFoundy journal, with the orange asterisk mark',
  products: 'DevFoundy products: screens from StageWrite Studio, FoundyCanvas and Foundy Flashcards',
  changelog: 'The DevFoundy changelog, with the orange asterisk mark',
  ...Object.fromEntries(PRODUCTS.map(p => [p.slug, `${p.name}: ${p.tagline}`]))
};

export const ORG = { '@type': 'Organization', '@id': `${SITE}#org`, name: 'DevFoundy', url: SITE };
export const PERSON = { '@type': 'Person', '@id': `${SITE}my-story#kenta`, name: 'Kenta Takizawa', url: pageUrl('my-story.html') };

/* `<` is escaped so that no text can close the script element. */
export const jsonLd = data => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')}</script>`;

/* items: [name, path] from the homepage down. */
export const crumbs = items => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: pageUrl(path) }))
});

export const shareImage = name => {
  if (!has(`assets/og/${name}.jpg`)) throw new Error(`assets/og/${name}.jpg is missing: see scripts/og-images.mjs`);
  return `${SITE}assets/og/${name}.jpg`;
};

export function social({ path, title, description, type = 'website', image = 'default', extra = [] }) {
  return [
    `<link rel="canonical" href="${pageUrl(path)}">`,
    `<meta property="og:type" content="${type}">`,
    '<meta property="og:site_name" content="DevFoundy">',
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${pageUrl(path)}">`,
    `<meta property="og:image" content="${shareImage(image)}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${esc(ALT[image])}">`,
    ...extra,
    '<meta name="twitter:card" content="summary_large_image">'
  ].join('\n');
}

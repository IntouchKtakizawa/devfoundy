/*
 * <!-- df:social --> for the hand-written pages. The page's own <title> and
 * description are the only copy to edit. Options: image (a name in assets/og),
 * type (og:type) and crumb (the page's name in the breadcrumb).
 */
import { read } from '../lib.mjs';
import { crumbs, jsonLd, social as tags } from '../social.mjs';

const plain = text => text.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

export function social(page, { image, type, crumb }) {
  const html = read(page);
  const find = (what, pattern) => plain(html.match(pattern)?.[1] || (() => { throw new Error(`${page} has no ${what}`); })());
  const title = find('title', /<title>([^<]+)<\/title>/), description = find('description', /<meta name="description" content="([^"]+)"/);
  return [
    tags({ path: page, title, description, image, type }),
    crumb && jsonLd(crumbs([['DevFoundy', 'index.html'], [crumb, page]]))
  ].filter(Boolean).join('\n');
}

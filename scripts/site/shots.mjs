/*
 * Product screenshots. assets/shots/manifest.json lists them best first:
 *   { slug, file, small, width, height, alt, caption, theme, kind }
 * `file` is the large image and `small` the half-size one.
 */
import { esc, has, read } from './lib.mjs';

const all = has('assets/shots/manifest.json') ? JSON.parse(read('assets/shots/manifest.json')) : [];

export const shots = (slug, kind = 'desktop') => all.filter(s => s.slug === slug && s.kind === kind);

/* `root` is rootOf(page). Pass eager for the one image that is the page's largest paint. */
export function picture(shot, root, { sizes = '100vw', eager = false, alt = shot.alt } = {}) {
  const small = shot.kind === 'mobile' ? 390 : 720;
  return `<img src="${root}assets/shots/${shot.small}" srcset="${root}assets/shots/${shot.small} ${small}w, ${root}assets/shots/${shot.file} ${shot.width}w" sizes="${sizes}" width="${shot.width}" height="${shot.height}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}

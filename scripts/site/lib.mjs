import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const SITE = 'https://devfoundy.devfoundy.workers.dev/';
export const EMAIL = 'devfoundy@gmail.com';

export const read = path => readFileSync(join(ROOT, path), 'utf8');
export const has = path => existsSync(join(ROOT, path));

export const esc = value => String(value)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* "assets/css/base.css" -> "assets/css/base.css?v=1a2b3c4d", so a changed file is never served stale. */
const hashes = new Map();
export function asset(path) {
  if (!hashes.has(path)) hashes.set(path, createHash('sha256').update(readFileSync(join(ROOT, path))).digest('hex').slice(0, 8));
  return `${path}?v=${hashes.get(path)}`;
}

/* The live host answers /projects.html with a redirect to /projects, so every address leaves out ".html". */
export const bare = path => path.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
export const pageUrl = path => SITE + bare(path);

/* Links between pages, in real <a> tags only. Source files can go on naming the .html file. */
export const cleanLinks = html => html.replace(/<a\s[^>]*>/g, tag => tag.replace(/(\shref=")(?![a-z][a-z\d+.-]*:|\/\/)([^"?#]+\.html)(?=["?#])/i, (_, before, path) => `${before}${bare(path) || './'}`));

/* How a page reaches the site root. 404.html is served at any depth, so it needs absolute paths. */
export const rootOf = page => page === '404.html' ? '/' : '../'.repeat(page.split('/').length - 1);

export const date = iso => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/* External links open in the same tab unless they leave for a form or social profile; the arrow is decorative. */
export const out = '<svg class="i i-out" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3h8v8M13 3 3 13"/></svg>';
export const right = '<svg class="i i-right" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h11M9 3.5 13.5 8 9 12.5"/></svg>';

/* The asterisk from assets/prints/mark.svg, drawn inline so it can be coloured and turned. */
export const MARK = '<svg class="mark" viewBox="0 0 48 48" aria-hidden="true"><rect class="mark-field" width="48" height="48"/><g class="mark-spokes" transform="translate(24 24)"><path d="M-3-18h6v36h-6z"/><path d="M-3-18h6v36h-6z" transform="rotate(45)"/><path d="M-3-18h6v36h-6z" transform="rotate(90)"/><path d="M-3-18h6v36h-6z" transform="rotate(135)"/></g></svg>';

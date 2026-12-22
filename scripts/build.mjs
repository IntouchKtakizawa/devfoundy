#!/usr/bin/env node
/*
 * Builds the site in place. No dependencies.
 *
 *   node scripts/build.mjs           write every generated file
 *   node scripts/build.mjs --check   write nothing; exit 1 if a file is out of date
 *
 * Most pages are written by hand. This script only fills the regions between
 * marker comments. The one other change it makes is to links between pages,
 * which lose their ".html" because the live host redirects those addresses:
 *
 *   <!-- df:head css="home" js="home" -->  …  <!-- /df:head -->
 *   <!-- df:header -->                     …  <!-- /df:header -->
 *   <!-- df:footer -->                     …  <!-- /df:footer -->
 *   <!-- df:social image="default" -->     …  <!-- /df:social -->
 *   <!-- df:NAME key="value" -->           …  <!-- /df:NAME -->
 *
 * NAME is a function exported from scripts/site/regions/*.mjs, called with
 * (page, options). Whole pages (product pages, the changelog) come from
 * scripts/site/pages/*.mjs, which export pages(): [{ path, html }].
 * build-journal.mjs still looks after the journal's own regions, the RSS feed
 * and the sitemap, and is run from here.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { cleanLinks, ROOT } from './site/lib.mjs';
import * as shell from './site/shell.mjs';

const CHECK = process.argv.includes('--check');
const here = join(ROOT, 'scripts/site');
const modules = async folder => existsSync(join(here, folder))
  ? Promise.all(readdirSync(join(here, folder)).filter(f => f.endsWith('.mjs')).sort().map(f => import(pathToFileURL(join(here, folder, f)))))
  : [];

const regions = Object.assign({}, ...(await modules('regions')).map(m => ({ ...m })), { head: shell.head, header: shell.header, footer: shell.footer });
const stale = [];
let count = 0;

function write(path, content) {
  count += 1;
  if (path.endsWith('.html')) content = cleanLinks(content);
  const file = join(ROOT, path);
  if (existsSync(file) && readFileSync(file, 'utf8') === content) return;
  stale.push(path);
  if (CHECK) return;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

const parse = text => Object.fromEntries([...text.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, k, v]) => {
  if (k === 'css' || k === 'js') return [k, v.split(/\s+/).filter(Boolean)];
  return [k, v === 'true' ? true : v === 'false' ? false : v];
}));

export function fill(page, html) {
  const seen = html.replace(/<!-- df:([\w-]+)([^>]*?) -->[\s\S]*?<!-- \/df:\1 -->/g, (all, name, options) => {
    const render = regions[name.replace(/-(\w)/g, (_, c) => c.toUpperCase())];
    if (!render) throw new Error(`${page}: no region called "${name}"`);
    return `<!-- df:${name}${options} -->\n${render(page, parse(options))}\n<!-- /df:${name} -->`;
  });
  const open = (seen.match(/<!-- df:/g) || []).length, close = (seen.match(/<!-- \/df:/g) || []).length;
  if (open !== close) throw new Error(`${page}: a df: region is not closed`);
  return seen;
}

/*
 * The journal script runs on both sides of the page build. The homepage, product pages and search read
 * post titles and dates from the files it writes, and its sitemap lists the pages written here.
 */
const runJournal = () => spawnSync(process.execPath, [join(ROOT, 'scripts/build-journal.mjs'), ...(CHECK ? ['--check'] : [])], { encoding: 'utf8' });
if (!CHECK) {
  const first = runJournal();
  if (first.status) { process.stderr.write(first.stdout + first.stderr); process.exit(1); }
}

const generated = new Set();
for (const module of await modules('pages')) {
  for (const { path, html, content } of await module.pages()) {
    generated.add(path);
    write(path, html ? fill(path, html) : content);
  }
}

const written = [...readdirSync(ROOT).filter(f => f.endsWith('.html')), ...readdirSync(join(ROOT, 'blog')).filter(f => f.endsWith('.html')).map(f => `blog/${f}`)];
for (const path of written) if (!generated.has(path)) write(path, fill(path, readFileSync(join(ROOT, path), 'utf8')));

/* A product removed or renamed in products.mjs would otherwise stay online. */
const orphans = readdirSync(join(ROOT, 'products')).filter(f => f.endsWith('.html') && !generated.has(`products/${f}`));
if (orphans.length) {
  console.error(`No product produces these pages. Delete them, and redirect the address if it was public:\n${orphans.map(f => `products/${f}`).join('\n')}`);
  process.exit(1);
}

const journal = runJournal();
process.stdout.write(journal.stdout);
process.stderr.write(journal.stderr);

console.log(`${stale.length} of ${count} files ${CHECK ? 'are out of date' : 'written'}.`);
if (CHECK && stale.length) console.log(stale.slice(0, 20).join('\n'));
process.exit((CHECK && stale.length) || journal.status ? 1 : 0);

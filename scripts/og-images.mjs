#!/usr/bin/env node
/*
 * Draws the sharing images in assets/og and assets/icon-180.png.
 *
 * This is the only script here that needs something installed: Playwright and
 * Google Chrome. The site build does not run it, and the images are committed,
 * so it is only needed after a product is added or renamed, or its first
 * screenshot changes. Run it from a folder that has Playwright installed:
 *
 *   mkdir og && cd og && npm install playwright
 *   node <repository>/scripts/og-images.mjs                 every image
 *   node <repository>/scripts/og-images.mjs sleeve journal  only these
 *
 * Everything comes from products.mjs, assets/shots and assets/prints. No
 * browser window opens.
 */
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { esc, read, ROOT } from './site/lib.mjs';
import { PRODUCTS } from './site/products.mjs';
import { shots } from './site/shots.mjs';

const { chromium } = createRequire(join(process.cwd(), 'og.js'))('playwright');

const MAX_BYTES = 120 * 1024;
const TYPES = { svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2' };
const data = path => `data:${TYPES[path.split('.').pop()]};base64,${readFileSync(join(ROOT, path)).toString('base64')}`;
const FIELD = { lavender: '#b3a4ee', pink: '#f898ac', lime: '#cbdf7f', cream: '#faf0d0', indigo: '#3339a9', wash: '#dcdaf2', orange: '#fb633e', ink: '#1b1a19' };
const DARK = new Set(['ink', 'indigo']);

const mark = cls => `<svg class="${cls}" viewBox="-24 -24 48 48"><path fill="#fb633e" d="M-24-24h48v48h-48z"/><g fill="#201f22">${[0, 45, 90, 135].map(a => `<path d="M-3-18h6v36h-6z" transform="rotate(${a})"/>`).join('')}</g></svg>`;
const brand = `<div class="brand">${mark('mark')}<b>DevFoundy<i>.</i></b></div>`;

const css = `
@font-face{font-family:"DF Sans";src:url(${data('assets/fonts/df-sans.woff2')});font-weight:400 750;font-stretch:100% 115%}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;background:var(--field);color:var(--text);font:450 30px/1.3 "DF Sans"}
.brand{position:absolute;right:56px;top:52px;display:flex;align-items:center;gap:14px}
.brand .mark{width:44px;height:44px;display:block}
.brand b{font:800 34px/1 "Helvetica Neue",Helvetica,Arial,sans-serif;letter-spacing:-.075em;padding-right:.075em}
.brand i{font-style:normal;color:var(--stop)}
h1{position:absolute;left:56px;top:48px;font-size:88px;line-height:1;font-weight:700;font-stretch:110%;letter-spacing:-.045em;white-space:nowrap}
.line{position:absolute;left:58px;top:158px;max-width:830px;text-wrap:balance}
.wide{position:absolute;left:56px;top:270px;width:842px;border-radius:14px 14px 0 0}
.tall{position:absolute;left:930px;top:180px;width:214px;border-radius:22px}
.print{position:absolute;left:56px;top:270px;width:1088px;border-radius:22px 22px 0 0}
.statement h1{top:auto;bottom:126px;font-size:124px;left:60px}
.statement .line{top:auto;bottom:58px;left:66px;max-width:620px;font-size:32px}
.statement.long h1{bottom:56px;font-size:84px;line-height:1.02;letter-spacing:-.04em}
.statement .brand{right:auto;left:64px;top:60px}
.statement .big{position:absolute;left:740px;top:0;width:630px;height:630px}
.bands{display:grid;grid-template-columns:repeat(3,1fr);position:absolute;inset:232px 0 0}
.bands div{overflow:hidden;padding:44px 0 0 44px}
.bands img{height:460px;border-radius:14px 0 0 0;display:block}`;

const page = ({ field, dark, cls = '', stop = '#fb633e', body }) => `<!DOCTYPE html><meta charset="utf-8"><style>${css}</style><body class="${cls}" style="--field:${field};--text:${dark ? '#f4f2ef' : '#161514'};--stop:${stop}">${body}`;
const image = (cls, path) => `<img class="${cls}" src="${data(path)}" alt="">`;

/* Midpoint's screenshots show coordinates on a street map, so its cover uses the illustration. */
const PRINT = new Set(['midpoint']);

/* A product's screens on its own colour, or its print illustration where it has no screen yet. */
function product(p) {
  const [wide] = PRINT.has(p.slug) ? [] : shots(p.slug), [tall] = shots(p.slug, 'mobile');
  return page({
    field: FIELD[p.tint], dark: DARK.has(p.tint), stop: p.tint === 'orange' ? 'inherit' : undefined,
    body: `${brand}<h1>${esc(p.name)}</h1><p class="line">${esc(p.tagline)}</p>
      ${wide ? image('wide', `assets/shots/${wide.file}`) : image('print', `assets/prints/${p.print}`)}${wide && tall ? image('tall', `assets/shots/${tall.file}`) : ''}`
  });
}

/* Words on the left, the mark itself running off the right edge. */
const statement = ({ title, line, field, dark }) => page({
  field, dark, cls: line ? 'statement' : 'statement long', stop: field === FIELD.orange ? 'inherit' : undefined,
  body: `${mark('big')}${brand}<h1>${title}</h1>${line ? `<p class="line">${line}</p>` : ''}`
});

const covers = {
  default: () => statement({ title: 'An independent<br>software studio<br>in Bangkok', field: FIELD.orange }),
  journal: () => statement({ title: 'Journal', line: 'Notes on building things', field: '#f5f5f3' }),
  changelog: () => statement({ title: 'Changelog', line: 'Every dated release, and what changed', field: '#0f0e0e', dark: true }),
  products: () => page({
    field: '#f5f5f3',
    body: `${brand}<h1>Products</h1><p class="line">Apps, games, courses and experiments</p>
      <div class="bands">${['stagewrite', 'foundycanvas', 'foundy-flashcards'].map(slug => {
        const p = PRODUCTS.find(item => item.slug === slug);
        return `<div style="background:${FIELD[p.tint]}">${image('', `assets/shots/${shots(slug)[0].file}`)}</div>`;
      }).join('')}</div>`
  }),
  ...Object.fromEntries(PRODUCTS.map(p => [p.slug, () => product(p)]))
};

const wanted = process.argv.slice(2);
for (const name of wanted) if (!covers[name]) throw new Error(`No image called "${name}". Choose from: ${Object.keys(covers).join(', ')}`);

mkdirSync(join(ROOT, 'assets/og'), { recursive: true });
const browser = await chromium.launch({ headless: true, channel: 'chrome' });
try {
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const name of wanted.length ? wanted : Object.keys(covers)) {
    await tab.setContent(covers[name]());
    await tab.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(img => img.decode()));
      /* A long name gets smaller until it clears the wordmark. */
      const title = document.querySelector('h1'), brand = document.querySelector('.brand').getBoundingClientRect();
      const limit = document.body.classList.contains('statement') ? 710 : brand.left - 40;
      for (let size = parseFloat(getComputedStyle(title).fontSize); title.getBoundingClientRect().right > limit && size > 40; size -= 2) title.style.fontSize = `${size}px`;
    });
    const path = join(ROOT, `assets/og/${name}.jpg`);
    let quality = 88;
    do { writeFileSync(path, await tab.screenshot({ type: 'jpeg', quality })); quality -= 4; } while (statSync(path).size > MAX_BYTES && quality > 60);
    console.log(`assets/og/${name}.jpg ${Math.round(statSync(path).size / 1024)} KB`);
  }
  if (!wanted.length) {
    await tab.setViewportSize({ width: 180, height: 180 });
    await tab.setContent(`<style>*{margin:0}svg{display:block;width:180px}</style>${read('assets/prints/mark.svg')}`);
    writeFileSync(join(ROOT, 'assets/icon-180.png'), await tab.screenshot());
  }
} finally {
  await browser.close();
}

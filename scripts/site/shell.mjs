/* The parts every page shares: <head> assets, header and footer. */
import { existsSync } from 'node:fs';
import { asset, EMAIL, MARK, out, rootOf } from './lib.mjs';
import { core } from './products.mjs';

export const NAV = [
  { href: 'projects.html', text: 'Products', also: /^products\// },
  { href: 'https://devfoundyacadamy.is-cool.dev/', text: 'Academy' },
  { href: 'journal.html', text: 'Journal', also: /^blog\// },
  { href: 'music.html', text: 'Music' },
  { href: 'my-story.html', text: 'About' }
];

export const SOCIAL = [
  { name: 'YouTube', href: 'https://www.youtube.com/@Devfoundy' },
  { name: 'Instagram', href: 'https://www.instagram.com/devfoundy/' },
  { name: 'GitHub', href: 'https://github.com/DevFoundy' },
  { name: 'Discord', href: 'https://discord.com/users/746212301874528336' }
];

/*
 * Runs before first paint: old github.io address, theme, language, and the
 * Japanese dictionaries when they are needed. English visitors never load them.
 */
function boot(page) {
  const root = rootOf(page);
  const key = page.replace(/\.html$/, '');
  const hasDictionary = existsSync(new URL(`../../assets/i18n/${key}.json`, import.meta.url));
  return `<script>(()=>{const l=location,d=document.documentElement,s=k=>{try{return localStorage.getItem(k)}catch{}};if(l.hostname==='devfoundy.github.io'&&/^\\/DevFoundy(?:\\/|$)/i.test(l.pathname)){l.replace('${'https://devfoundy.devfoundy.workers.dev/'}'+l.pathname.replace(/^\\/DevFoundy\\/?/i,'')+l.search+l.hash);return}d.classList.add('js');const t=s('devfoundy-theme');d.dataset.theme=t==='light'||t==='dark'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.querySelectorAll('meta[name=theme-color]').forEach(m=>m.content=d.dataset.theme==='dark'?'#0f0e0e':'#f5f5f3');const D=window.DF={root:new URL('${root || './'}',l.href).href,page:'${key}'};D.load=()=>D.dict||=Promise.all(['common',${page.startsWith('blog/') ? `'journal',` : ''}${hasDictionary ? 'D.page' : ''}].map(k=>fetch(D.root+'assets/i18n/'+k+'.json').then(r=>r.ok?r.json():Promise.reject()).catch(()=>{D.bad=1;return{}}))).then(a=>{if(D.bad)D.bad=D.dict=0;return Object.assign({},...a)});if(s('devfoundy-language')==='ja'){d.dataset.language=d.lang='ja';d.classList.add('ja-wait');D.load();setTimeout(()=>d.classList.remove('ja-wait'),1500)}})()</script>`;
}

/* options.css / options.js name files in assets/css and assets/js. */
export function head(page, { css = [], js = [], music = true } = {}) {
  const r = rootOf(page);
  const styles = ['base', ...css].map(n => `<link rel="stylesheet" href="${r}${asset(`assets/css/${n}.css`)}">`);
  const scripts = ['i18n', 'shell', ...js].map(n => `<script src="${r}${asset(`assets/js/${n}.js`)}" defer></script>`);
  const player = music ? [
    `<link rel="stylesheet" href="${r}${asset('assets/music-player.css')}">`,
    `<script src="${r}${asset('assets/music/tracks.js')}" defer></script>`,
    `<script src="${r}${asset('assets/music-player.js')}" data-full="${r}${asset('assets/music-player-full.js')}" defer></script>`
  ] : [];
  return [
    /* Before the script, which repaints both when the visitor has chosen a theme. */
    '<meta name="theme-color" media="(prefers-color-scheme: light)" content="#f5f5f3">',
    '<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0f0e0e">',
    boot(page),
    /* Inline because Chrome often looks for this before base.css arrives, then drops the transition with a console error. */
    '<style>@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style>',
    `<link rel="icon" href="${r}assets/prints/mark.svg" type="image/svg+xml">`,
    `<link rel="apple-touch-icon" href="${r}assets/icon-180.png">`,
    `<link rel="preload" href="${r}assets/fonts/df-sans.woff2" as="font" type="font/woff2" crossorigin>`,
    ...styles, ...player, ...scripts
  ].join('\n');
}

export function header(page) {
  const r = rootOf(page);
  const links = NAV.map(({ href, text, also }) => {
    const external = href.startsWith('http');
    const current = href === page ? ' aria-current="page"' : also?.test(page) ? ' aria-current="true"' : '';
    return `<a href="${external ? href : r + href}"${current}>${text}${external ? ` ${out}` : ''}</a>`;
  }).join('\n      ');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="top" data-top>
  <div class="page top-in">
    <a class="brand" href="${r}index.html" aria-label="DevFoundy home">${MARK}<span class="brand-word">DevFoundy<i>.</i></span></a>
    <nav class="top-nav" id="navigation" aria-label="Main navigation">
      ${links}
      <a class="nav-contact" href="${r}contact.html"${page === 'contact.html' ? ' aria-current="page"' : ''}>Contact</a>
    </nav>
    <div class="top-tools">
      <button class="tool tool-search" type="button" data-palette data-src="${r}${asset('assets/js/palette.js')}" data-css="${r}${asset('assets/css/palette.css')}" data-index="${r}assets/search.json" aria-haspopup="dialog" hidden><span class="sr">Search the site</span><svg class="i" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3.5 3.5"/></svg><kbd data-kbd aria-hidden="true">⌘K</kbd></button>
      <button class="tool tool-lang" type="button" data-lang-toggle data-no-i18n lang="ja" title="日本語に切り替える" hidden>日本語</button>
      <button class="tool tool-theme" type="button" data-theme-toggle aria-label="Switch to dark mode" hidden><svg class="i" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><path class="fill" d="M8 2.5a5.5 5.5 0 0 1 0 11z"/></svg></button>
      <a class="btn btn-ink top-cta" href="${r}contact.html"${page === 'contact.html' ? ' aria-current="page"' : ''}>Contact</a>
      <button class="tool tool-menu" type="button" data-menu aria-expanded="false" aria-controls="navigation" aria-label="Menu" hidden><span></span><span></span></button>
    </div>
  </div>
</header>`;
}

export function footer(page) {
  const r = rootOf(page);
  const list = items => `<ul>${items.map(([href, text, ext]) => `<li><a href="${ext ? href : r + href}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${text}${ext ? ` ${out}` : ''}</a></li>`).join('')}</ul>`;
  return `<footer class="foot">
  <div class="page">
    <div class="foot-top">
      <div class="foot-brand">
        <a class="brand" href="${r}index.html" aria-label="DevFoundy home">${MARK}<span class="brand-word">DevFoundy<i>.</i></span></a>
        <p>An independent software studio in Bangkok, run by Kenta Takizawa. Built out of curiosity.</p>
        <a class="foot-mail" href="mailto:${EMAIL}">${EMAIL}</a>
      </div>
      <nav aria-labelledby="foot-products"><h2 id="foot-products">Products</h2>${list([...core.map(p => [`products/${p.slug}.html`, p.name]), ['projects.html', 'See all products']])}</nav>
      <nav aria-labelledby="foot-studio"><h2 id="foot-studio">The studio</h2>${list([['my-story.html', 'My story'], ['journal.html', 'Journal'], ['music.html', 'Music'], ['changelog.html', 'Changelog'], ['resources.html', 'Resources'], ['index.html#services', 'Website services'], ['index.html#support', 'Support DevFoundy']])}</nav>
      <nav aria-labelledby="foot-connect"><h2 id="foot-connect">Connect</h2>${list([['contact.html', 'Contact'], ...SOCIAL.map(s => [s.href, s.name, true]), ['feed.xml', 'RSS feed']])}</nav>
    </div>
    <div class="foot-end">
      <p>© 2026 DevFoundy. Created by Kenta.</p>
      <a href="#main">Back to top</a>
    </div>
  </div>
</footer>`;
}

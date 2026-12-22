/* Regions for projects.html. Everything is in the HTML; assets/js/catalogue.js only filters it. */
import { esc, right, SITE } from '../lib.mjs';
import { crumbs, jsonLd, ORG } from '../social.mjs';
import { CATEGORIES, CONCEPTS, STATUS } from '../products.mjs';
import { JA, t } from '../pages/parts/ja.mjs';
import { category, extra, links, media, products, status } from '../pages/parts/media.mjs';

/* What a search can match, in both languages. Long copy is reduced to its distinct words. */
const SMALL = new Set('the and for with your you that this from are has have can its into when what each every one own not but they them their then than also only more most any all out how who'.split(' '));
function searchText(p) {
  const head = [p.name, p.short, ...(p.d.also || []), p.kind, p.tagline, category(p.category), STATUS[p.status].name, ...p.stack, p.licence || '', ...(p.d.points || []).map(x => x[0])];
  const words = [p.d.lead, ...(p.d.points || []).map(x => x[1])].join(' ').toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}#.+-]{2,}/gu) || [];
  const ja = [p.name, p.kind, p.tagline, category(p.category), ...(p.d.points || []).map(x => x[0])].map(s => JA[s]).filter(Boolean);
  return [...head, ...ja, ...new Set(words.map(w => w.replace(/[.-]+$/, '')).filter(w => !SMALL.has(w)))].filter(Boolean).join(' ').normalize('NFKC').toLowerCase();
}

/* The first and sixth main products run the full width; the grid is in catalogue.css. */
const SIZES = {
  full: '(min-width: 900px) min(55vw, 860px), 92vw',
  part: '(min-width: 900px) min(39vw, 576px), (min-width: 640px) 46vw, 92vw',
  small: '(min-width: 1100px) 400px, 160px'
};

function entry(p, i, big) {
  const sizes = big ? SIZES[i === 0 || i === 5 ? 'full' : 'part'] : SIZES.small;
  return `<li class="entry" id="${p.anchor}" data-entry data-category="${p.category}" data-status="${p.status}" data-search="${esc(searchText(p))}">
      ${media(p, '', { sizes, decorative: true, eager: p.flagship })}
      <div class="entry-text"><h3><a href="products/${p.slug}.html">${esc(p.name)}</a></h3><p class="entry-kind">${esc(p.kind)}</p><p class="entry-line">${esc(p.tagline)}</p></div>
      <p class="entry-status">${status(p)}</p>
      <div class="entry-links">${links(p, { primary: 'link', secondary: 'link link-quiet' }).join('')}</div>
    </li>`;
}

export function catalogue() {
  const main = products.filter(p => p.core), rest = products.filter(p => !p.core);
  const used = new Set(products.map(p => p.status));
  return `<form class="page finder" data-finder role="search" aria-label="${t('Find a product', 'プロダクトを探す')}">
  <div class="finder-search"><label class="sr" for="finder-q">${t('Search products', 'プロダクトを検索')}</label><input class="field" id="finder-q" name="q" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="${t('Search by name, topic or technology', '名前、内容、技術で検索')}"></div>
  <fieldset class="finder-kinds"><legend class="sr">Category</legend>${[['', t('Everything', 'すべて')], ...CATEGORIES.map(c => [c.id, c.name])].map(([id, name], i) => `<label><input type="radio" name="category" value="${id}"${i ? '' : ' checked'}><span>${esc(name)}</span></label>`).join('')}</fieldset>
  <div class="finder-status"><label class="sr" for="finder-status">Status</label><select class="field" id="finder-status" name="status"><option value="">${t('Any status', 'すべての状況')}</option>${Object.entries(STATUS).filter(([id]) => used.has(id)).map(([id, s]) => `<option value="${id}">${s.name}</option>`).join('')}</select></div>
</form>
<div class="page catalogue" data-catalogue data-view="browse">
  <p class="sr" role="status" data-announce data-no-i18n></p>
  <div class="result" data-result hidden><p data-count data-no-i18n aria-hidden="true"></p><button class="link" type="button" data-reset>${t('Clear filters', '絞り込みを解除')}</button></div>
  <section class="main-products" aria-labelledby="main-title" data-group>
    <h2 class="sr" id="main-title">${t('Main products', '主なプロダクト')}</h2>
    <ul>${main.map((p, i) => entry(p, i, true)).join('\n    ')}</ul>
  </section>
  <section class="more-products" aria-labelledby="more-title" data-group>
    <h2 id="more-title">${t('And the rest', 'そのほかのプロダクト')}</h2>
    <div class="more-in"><ul>${rest.map((p, i) => entry(p, i)).join('\n    ')}</ul>
    <div class="preview" data-preview aria-hidden="true">${media(rest[0], '', { decorative: true, named: false, sizes: '400px' })}</div></div>
  </section>
  <div class="empty" data-empty hidden><h2>${t('Nothing here by that name', '見つかりませんでした')}</h2><p>${t('Try a shorter word, or look through everything.', '短い言葉で試すか、一覧からお探しください。')}</p><button class="btn btn-line" type="button" data-reset>${t('Show all products', 'すべてのプロダクトを表示')}</button></div>
</div>`;
}

export const catalogueStatuses = () => {
  const used = new Set(products.map(p => p.status));
  return `<section class="page labels" aria-labelledby="labels-title">
  <h2 id="labels-title">${t('What the labels mean', '表示の意味')}</h2>
  <div><dl>${Object.entries(STATUS).filter(([id]) => used.has(id)).map(([id, s]) => `<div><dt><span class="status status-${id}">${s.name}</span></dt><dd>${s.about}</dd></div>`).join('')}</dl>
  <p>${t('Some projects run entirely in your browser; others need a local app or backend. Find setup instructions in each project’s source repository.', 'ブラウザーだけで動くものもあれば、ローカルアプリやバックエンドが必要なものもあります。設定方法は、それぞれのソースリポジトリをご覧ください。')}</p>
  <a class="link" href="changelog.html">${t('See what changed recently', '最近の変更を見る')} ${right}</a></div>
</section>`;
};

/* Concepts have no page, no link and no date. */
export const catalogueConcepts = () => `<section class="page future" id="future" aria-labelledby="future-title">
  <div class="future-head"><h2 id="future-title">${t('What’s next', 'これから')}</h2><p class="lede">${t('Five ideas I’m considering, starting with tools that support my website services. None of them exist yet.', '検討中の5つのアイデアです。まずは、ウェブサイト制作のサービスを支えるツールから考えています。どれも、まだ存在していません。')}</p></div>
  <ul>${CONCEPTS.map(c => `<li><h3>${esc(c.name)}</h3><p>${esc(c.text)}</p></li>`).join('')}</ul>
</section>`;

export const catalogueHead = () => `${extra('', 'project-warning')}
${jsonLd({ '@graph': [
  { '@type': 'CollectionPage', '@id': `${SITE}projects#page`, name: 'Products', url: `${SITE}projects`, publisher: ORG,
    mainEntity: { '@type': 'ItemList', numberOfItems: products.length, itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: `${SITE}products/${p.slug}` })) } },
  crumbs([['DevFoundy', 'index.html'], ['Products', 'projects.html']])
] })}`;

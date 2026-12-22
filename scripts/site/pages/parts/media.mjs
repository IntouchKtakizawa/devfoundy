/* Pieces shared by the catalogue, the product pages and the changelog. */
import { asset, esc, out, read } from '../../lib.mjs';
import { CATEGORIES, PRODUCTS, STATUS } from '../../products.mjs';
import { DETAILS } from '../../product-details.mjs';
import { picture, shots } from '../../shots.mjs';
import { t } from './ja.mjs';

/* products.mjs with the evidence-based corrections from product-details.mjs applied. */
export const products = PRODUCTS.map(p => {
  const d = DETAILS[p.slug];
  return { ...p, d, version: 'version' in d ? d.version : p.version, licence: d.licence || p.licence };
});
export const product = slug => products.find(p => p.slug === slug);
export const category = id => CATEGORIES.find(c => c.id === id).name;
export const status = p => `<span class="status status-${p.status}">${STATUS[p.status].name}</span>`;

/* Print illustrations and their alt text. */
const PRINT_ALT = {
  'stagewrite-score-poster.svg': t('Illustration of a music score, metronome and piano keys', '楽譜、メトロノーム、ピアノの鍵盤のイラスト'),
  'first-website-launch.svg': t('Illustration of a browser window with code symbols and a rocket lifting off', 'コード記号のあるブラウザー画面と、打ち上がるロケットのイラスト'),
  'canvas-mind-map.svg': t('Illustration of a mind map with an idea at the centre linked to surrounding notes', '中央のアイデアが周囲のメモにつながるマインドマップのイラスト'),
  'chess-knight-board.svg': t('Illustration of a green chess knight and two pawns on a chessboard', 'チェス盤の上の緑のナイトと2つのポーンのイラスト'),
  'flashcard-stack.svg': t('Illustration of a stack of flashcards with a flip arrow and a lightbulb', '反転の矢印と電球を添えた、重ねた単語カードのイラスト'),
  'sleeve.svg': t('Illustration of a vinyl record sliding out of its sleeve', 'ジャケットから滑り出すレコードのイラスト'),
  'kinetic.svg': t('Illustration of a purple dumbbell on a green grid', '緑の方眼に置かれた紫のダンベルのイラスト'),
  'fit-stopwatch-tracker.svg': t('Illustration of a stopwatch, a dumbbell and an activity tracker', 'ストップウォッチ、ダンベル、活動量計のイラスト'),
  'flow-ledger-coins.svg': t('Illustration of an open ledger, a rising bar chart and stacks of coins', '開いた帳簿、上昇する棒グラフ、積まれた硬貨のイラスト'),
  'little-world-town.svg': t('Illustration of a small town with houses, a clock tower and residents on a floating island', '浮島の上に家、時計塔、住民がいる小さな町のイラスト'),
  'midpoint-meeting-map.svg': t('Illustration of a folded map with two routes meeting at a café pin', '2つの経路がカフェのピンで出会う、折りたたみ地図のイラスト'),
  'kineticpeak-summit-barbell.svg': t('Illustration of a loaded barbell and flag on a mountain summit with a medal', '山頂のバーベルと旗、メダルのイラスト'),
  'frontlines-tactical-map.svg': t('Illustration of a hexagonal battle map with flags, unit tokens and attack arrows', '旗、部隊の駒、攻撃の矢印がある六角形の戦場マップのイラスト'),
  'stagecue-iem-pack.svg': t('Illustration of an in-ear monitor belt pack with two earpieces', '2つのイヤホンをつないだイヤモニ用ベルトパックのイラスト'),
  'thumbnail-layered-frames.svg': t('Illustration of layered image frames with a pen tool, colour swatches and a cursor', '重なった画像フレーム、ペンツール、色見本、カーソルのイラスト'),
  'portable-ssd-laptop.svg': t('Illustration of a portable SSD connected to a laptop', 'ノートパソコンに接続したポータブルSSDのイラスト'),
  'human-ai-attraction-study.svg': t('Illustration of a person and a robot facing each other with a heart and a survey chart between them', '向かい合う人とロボットの間に、ハートとアンケートのグラフがあるイラスト')
};
const IMAGES = {
  debateai: { file: 'debateai.png', width: 1440, height: 900, alt: t('DebateAI with a debate motion being set up', 'ディベートの論題を設定しているDebateAIの画面') },
  jarvis: { file: 'jarvis-ai.jpg', width: 1280, height: 720, alt: t('The JARVIS interface', 'JARVISの画面') }
};

/* --ink follows the theme; product artwork always sits on the fixed dark. */
const field = p => p.tint === 'ink' ? '--night-2' : `--${p.tint}`;

const size = new Map();
function viewBox(file) {
  if (!size.has(file)) size.set(file, read(`assets/prints/${file}`).slice(0, 400).match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number));
  return size.get(file);
}

/*
 * A product's best picture: a real screen on its colour field, else its print
 * illustration, else an older screenshot, else its name set large.
 * `decorative` drops the alt text where the product's name sits right beside it.
 */
export function media(p, root, { sizes = '100vw', eager = false, decorative = false, named = true, tag = 'span' } = {}) {
  const [shot] = shots(p.slug);
  const load = eager ? ' fetchpriority="high"' : ' loading="lazy"';
  let kind, inner;
  if (shot) { kind = 'shot'; inner = picture(shot, root, { sizes, eager, ...(decorative && { alt: '' }) }); }
  else if (IMAGES[p.slug]) {
    const i = IMAGES[p.slug];
    kind = 'shot'; inner = `<img src="${root}assets/projects/${i.file}" width="${i.width}" height="${i.height}" alt="${decorative ? '' : esc(i.alt)}"${load} decoding="async">`;
  } else if (p.print) {
    const [w, h] = viewBox(p.print);
    kind = 'print'; inner = `<img src="${root}assets/prints/${p.print}" width="${w}" height="${h}" alt="${decorative ? '' : esc(PRINT_ALT[p.print])}"${load} decoding="async">`;
  } else { kind = 'name'; inner = `<b aria-hidden="true" data-no-i18n>${esc(p.short)}</b>`; }
  return `<${tag} class="media media-${kind}" style="--field:var(${field(p)})${named ? `;--vt:product-${p.slug}` : ''}">${inner}</${tag}>`;
}

const external = (href, text, cls, warn) => `<a class="${cls}" href="${esc(href)}"${warn ? ` data-project-warning="${esc(warn)}"` : ''} target="_blank" rel="noopener noreferrer">${esc(text)} ${out}</a>`;

/* Live, website and source links. The warning goes on the live link, or on the source when that is all there is. */
export function links(p, { primary = 'btn', secondary = 'link' } = {}) {
  const { live, liveLabel, site, source, warn } = p.links, list = [];
  if (live) list.push(external(live, liveLabel, primary, warn));
  if (site) list.push(external(site, 'Website', secondary));
  if (source) list.push(external(source, 'Source code', live ? secondary : primary, live ? '' : warn));
  return list;
}

/* The "before you continue" dialog and the trailer live outside assets/css and assets/js. */
export const extra = (root, name) => `<link rel="stylesheet" href="${root}${asset(`assets/${name}.css`)}">\n<script src="${root}${asset(`assets/${name}.js`)}" defer></script>`;

export const ld = data => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')}</script>`;
export const names = products.flatMap(p => [p.name, p.short, ...(p.d.also || [])]);

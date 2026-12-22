/*
 * Japanese for the catalogue, product pages and changelog.
 *
 * t(english, japanese) returns the English and remembers the Japanese, so the
 * two are written side by side in product-details.mjs. Everything that comes
 * from products.mjs or the page templates is listed below. The build then
 * writes one dictionary per page, holding only the strings on that page.
 */
import { read } from '../../lib.mjs';

export const JA = {};
export const t = (en, ja) => { JA[en] = ja; return en; };

/* Names and technical terms that stay as they are. */
export const SAME = new Set(['HTML', 'CSS', 'JavaScript', 'TypeScript', 'Git', 'React', 'React Native', 'React Flow', 'Next.js', 'Node.js', 'Expo', 'Express', 'Firebase', 'IndexedDB', 'PWA', 'Rust', 'Tauri', 'Stockfish', 'Three.js', 'WebGL', 'Vite', 'Web Audio', 'Canvas', 'OpenStreetMap', 'MIT', 'GPL-3.0', 'DevFoundy', 'SiteDoctor', 'CuePilot', 'RepoLens', 'DevFoundy Marketplace']);

const add = pairs => Object.assign(JA, pairs);

/* Text the journal already translated: post titles. */
const journal = JSON.parse(read('assets/i18n/journal.json'));
const plain = s => s.replace(/[’‘]/g, "'").toLowerCase();
const byTitle = new Map(Object.entries(journal).map(([k, v]) => [plain(k), v]));
export const postTitle = english => { const ja = byTitle.get(plain(english)); if (ja) JA[english] = ja; return english; };

/* products.mjs */
add({
  'Learning': '学習', 'Music & stage': '音楽・舞台', 'Productivity': '仕事・整理', 'Fitness': 'フィットネス', 'Games & worlds': 'ゲーム・世界', 'AI': 'AI',
  'Ready to use today.': '今すぐ使えます。',
  'Usable, and still changing.': '使えますが、まだ変わり続けています。',
  'Try part of it online. The full version needs your own setup.': '一部をオンラインで試せます。すべての機能を使うには、ご自身の環境での設定が必要です。',
  'Not ready to open yet.': 'まだ公開できる段階ではありません。',
  'A study in progress, not software.': 'ソフトウェアではなく、進行中の研究です。',
  'Songwriting studio': '作曲スタジオ', 'Free courses': '無料コース', 'Visual workspace': 'ビジュアルワークスペース', 'Chess analysis': 'チェス分析', 'Study tool': '学習ツール', 'Music journal': '音楽日記', 'Workout planner': 'トレーニング計画', 'Activity tracker': '活動の記録', 'Personal finance': '家計管理', '3D exploration game': '3D探索ゲーム', 'World simulation': '世界シミュレーション', 'Meeting planner': '集合場所探し', 'Debate preparation': 'ディベートの準備', 'Personal assistant': 'パーソナルアシスタント', 'Weightlifting tracker': 'ウエイトトレーニングの記録', 'Beginner workbook': '初心者向けワークブック', 'Strategy game': 'ストラテジーゲーム', 'Stage technology': '舞台技術', 'Design tool': 'デザインツール', 'Early experiment': '初期の実験', 'Psychology research': '心理学研究',
  'Turn a musical idea into chord progressions and arrangements.': '音楽のアイデアを、コード進行とアレンジに変えます。',
  'Free, practical courses in AI, software development, computer science and creative technology.': 'AI、ソフトウェア開発、コンピューターサイエンス、クリエイティブ技術を実践的に学べる無料コースです。',
  'A free, open-source visual workspace for ideas, mind maps and project plans.': 'アイデア、マインドマップ、プロジェクト計画のための、無料でオープンソースのビジュアルワークスペースです。',
  'Study your games, practise tactics, and get deeper chess analysis.': '自分の対局を振り返り、戦術を練習し、より深く分析できます。',
  'Learn smarter with flashcards, active recall, and spaced repetition.': 'フラッシュカード、思い出す練習、間隔反復で、効率よく学べます。',
  'Discover music, rate songs and albums, and keep a listening journal.': '新しい音楽を見つけ、曲やアルバムを評価して、聴いた音楽を記録できます。',
  'Plan your workouts, log each set, and follow your progress.': 'トレーニングを計画し、セットごとに記録して、成長を確認できます。',
  'A playful, privacy-first fitness and activity companion.': 'プライバシーを重視した、楽しく使えるフィットネスと活動の記録アプリです。',
  'Understand spending and reconcile your personal finances.': '支出を把握し、個人のお金の記録を照合できます。',
  'Walk through nine moments in Earth’s history and one imagined future.': '地球の歴史の9つの時代と、想像で描いた未来を歩いて巡れます。',
  'Explore a town, build a city, and shape an Earth strategy sandbox.': '町を歩き、都市をつくり、地球を舞台にした戦略サンドボックスを動かせます。',
  'Find a meeting place that makes the journey fairer for everyone.': '全員の移動ができるだけ公平になる集合場所を見つけます。',
  'Prepare debate strategies and speeches that fit your speaking time.': 'ディベートの戦略と、持ち時間に合ったスピーチを準備できます。',
  'A personal assistant with chat, voice, notes, memory, and interactive tools.': 'チャット、音声、メモ、記憶、対話型ツールを備えたパーソナルアシスタントです。',
  'A gamified weightlifting tracker built around each training session.': '毎回のトレーニングを軸にした、ゲーム感覚のウエイトトレーニング記録アプリです。',
  'Build & Deploy Your First Website': 'はじめてのウェブサイトを作って公開しよう', 'First Website': 'はじめてのウェブサイト',
  'A free beginner course that takes a first website from starter files to deployment.': 'ひな形のファイルから公開まで、はじめてのウェブサイトを作り上げる初心者向けの無料コースです。',
  'A real-time strategy game project with tactical battles.': '戦術的な戦闘を描く、開発中のリアルタイムストラテジーゲームです。',
  'A stage-technology experiment built around live production workflows.': '公演の現場の流れをもとにした、舞台技術の実験です。',
  'Create consistent thumbnails and cover art directly in your browser.': '統一感のあるサムネイルやカバー画像を、ブラウザーだけで作れます。',
  'An early-stage project exploring a portable developer workspace.': '持ち運べる開発環境を探る、初期段階のプロジェクトです。',
  'Human–AI Romantic Attraction': 'AIに抱く恋愛感情', 'Human–AI study': 'AIへの感情の研究',
  'How loneliness, anthropomorphism and perceived empathy relate to attachment to conversational AI.': '孤独、擬人化、そして感じ取る共感が、対話型AIへの愛着とどう関わるかを調べる研究です。',
  'Open app': 'アプリを開く', 'Start learning': '学習を始める', 'Open beta': 'ベータ版を開く', 'Play in browser': 'ブラウザーで遊ぶ', 'Open demo': 'デモを開く', 'Open interface': '画面を開く', 'Open web preview': 'ウェブ版プレビューを開く', 'Read free course': '無料コースを読む',
  'In-browser code labs': 'ブラウザー内のコード演習', 'Spaced repetition': '間隔反復', 'Local storage': 'ローカルストレージ', 'Browser graphics': 'ブラウザーグラフィックス', 'Literature review': '文献レビュー', 'Planned survey': 'アンケート調査（予定）',
  'A website review and repair tool concept to support my website-fixing service.': 'ウェブサイトの改善サービスを支える、診断と修正のためのツールの構想です。',
  'Client Portal': 'クライアントポータル',
  'A client workspace concept for keeping project updates, feedback, and files in one place.': '進捗、フィードバック、ファイルを一か所にまとめる、お客様向けワークスペースの構想です。',
  'A concept for solving the live-performance and cueing problems I’ve experienced firsthand.': '自分がライブ演奏で経験した、進行や合図に関する課題を解決するための構想です。',
  'An AI-assisted repository exploration concept that brings together my interests in AI and software engineering.': 'AIとソフトウェア開発への関心を組み合わせた、リポジトリの内容を調べるツールの構想です。',
  'A marketplace concept for sharing and selling digital resources through DevFoundy.': 'DevFoundyでデジタル素材を共有・販売するマーケットプレイスの構想です。',
  'First release, with every era open': '最初のリリース。すべての時代を公開',
  'Everyday overhaul: faster voice and turn detection': '日常使いのための大改修。音声と発話の検出を高速化',
  'Japanese, Thai, calendar reminders and Apple Health import': '日本語とタイ語、カレンダー通知、Appleヘルスケアの取り込み',
  'First public release': '最初の一般公開', 'Simpler to use, on every screen size': 'どの画面サイズでも、よりシンプルに',
  'Rebuilt from the ground up, phone first': 'スマートフォンを第一に、一から作り直し'
});

/* Page templates */
add({
  'All products': 'すべてのプロダクト', 'Breadcrumb': 'パンくずリスト',
  'Website': 'ウェブサイト', 'Source code': 'ソースコード',
  'Status': '状況', 'Version': 'バージョン', 'Licence': 'ライセンス', 'Category': 'カテゴリー', 'Built with': '使用技術',
  'What it does': 'できること', 'Good to know': '知っておいてほしいこと', 'What it doesn’t do': 'できないこと', 'Current limits': '現在の制限',
  'Screens': '画面', 'Select an image to see it larger.': '画像を選ぶと拡大表示します。',
  'Version history': 'バージョン履歴', 'See every release': 'すべてのリリースを見る', 'From the journal': 'ジャーナルから',
  'Previous': '前へ', 'Next': '次へ', 'More products': 'ほかのプロダクト',
  'Your data': 'データの保存先', 'Accounts': 'アカウント', 'Offline': 'オフライン', 'Works on': '対応環境', 'Languages': '言語', 'Backups': 'バックアップ', 'What you need': '必要なもの', 'Privacy': 'プライバシー', 'Import and export': '読み込みと書き出し', 'How it works': '仕組み', 'Saved progress': '進行状況の保存', 'Controls': '操作方法',
  'Close': '閉じる', 'Previous image': '前の画像', 'Next image': '次の画像', '{n} of {total}': '{total}枚中{n}枚目', 'View larger': '拡大して見る',
  'No date recorded': '日付の記録なし',
  'Not yet in a numbered version': 'まだ番号付きのバージョンに含まれていないもの'
});

/* "22 Dec 2026" and "December 2026" */
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function jaDate(s) {
  const m = s.match(/^(?:(\d{1,2}) )?([A-Z][a-z]{2})[a-z]* (\d{4})$/);
  const month = m && months.indexOf(m[2]) + 1;
  return month ? `${m[3]}年${month}月${m[1] ? `${+m[1]}日` : ''}` : null;
}

export const decode = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(?:39|x27);/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const clean = s => decode(s).trim().replace(/\s+/g, ' ');

/* The same strings assets/js/i18n.js collects in the browser. */
export function strings(html) {
  const found = new Set();
  const title = html.match(/<title>([\s\S]*?)<\/title>/); if (title) found.add(clean(title[1]));
  for (const [, , text] of html.matchAll(/<meta (name="description"|property="og:(?:title|description)") content="([^"]*)"/g)) found.add(clean(text));
  const body = (html.match(/<body[\s\S]*/) || [html])[0]
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|svg|pre|code)\b[\s\S]*?<\/\1>/g, '')
    .replace(/<(\w+)[^>]*\sdata-no-i18n[^>]*>[\s\S]*?<\/\1>/g, '');
  for (const [, text] of body.matchAll(/\s(?:aria-label|placeholder|alt|title|data-label|data-caption)="([^"]*)"/g)) if (text.trim()) found.add(clean(text));
  for (const text of body.replace(/<[^>]*>/g, '\n\u0000').split('\u0000')) if (text.trim()) found.add(clean(text));
  return [...found];
}

const common = JSON.parse(read('assets/i18n/common.json'));
const neutral = s => SAME.has(s) || !/[A-Za-z]/.test(s) || /^v?\d[\d.]*$/.test(s);

/* A page's dictionary, plus the strings that still have no Japanese. `extra` lists text a script adds. */
export function dictionary(html, { extra = [], names = [] } = {}) {
  const out = {}, missing = [];
  for (const s of [...strings(html), ...extra]) {
    const ja = JA[s] ?? jaDate(s);
    if (ja) { if (ja !== s) out[s] = ja; }
    else if (!common[s] && !neutral(s) && !names.includes(s)) missing.push(s);
  }
  return { json: `${JSON.stringify(out, null, 1)}\n`, missing };
}

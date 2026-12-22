/*
 * The longer copy behind each product page and the changelog. The short facts
 * (name, status, links) stay in products.mjs.
 *
 * Every claim comes from the product's own README, changelog, or what its live
 * site says. Where the two disagree the live site wins, and a comment says so.
 * t(english, japanese) keeps both languages side by side.
 *
 *   title, description   for search engines and link previews
 *   lead                 the opening paragraph
 *   points               [heading, text] rows under "What it does"
 *   facts                [label, text] rows under "Good to know"
 *   limits               what it does not do yet, when the docs say so
 *   posts                journal entries by file name
 *   notes                release notes by version, for RELEASES in products.mjs
 *   undated              a version without a release date, or work that has shipped without a number
 *   version, licence     only to correct products.mjs with evidence; null hides it
 */
import { t } from './pages/parts/ja.mjs';

const onDevice = t('Stored in your browser, on this device.', 'お使いの端末のブラウザー内に保存されます。');
const none = t('None needed.', '必要ありません。');

export const DETAILS = {
  stagewrite: {
    title: t('StageWrite Studio: write chords, build a band — DevFoundy', 'StageWrite Studio：コードを書き、バンドを組み立てる — DevFoundy'),
    description: t('A songwriting studio for phone and desktop. Generate chord progressions, edit and lock chords, add a backing band, and export MIDI. No account needed.', 'スマートフォンでもパソコンでも使える作曲スタジオ。コード進行を生成し、編集や固定をして、伴奏バンドを加え、MIDIで書き出せます。アカウントは不要です。'),
    lead: t('Pick a genre and a mood, generate a progression, and keep the chords you like. Then build a band around them, on your phone or your desktop.', 'ジャンルと雰囲気を選んでコード進行を生成し、気に入ったコードを残します。そこにバンドの伴奏を重ねていけます。スマートフォンでもパソコンでも使えます。'),
    licence: 'MIT', // LICENSE in the repository
    trailer: true,
    points: [
      [t('Write', '書く'), t('Choose from 10 genres and 9 moods, then generate four or eight chords at three levels of complexity. Locked chords stay put when you generate again. You can also type a chord such as F#m7b5, drag chords into order, transpose, and undo any change.', '10のジャンルと9の雰囲気から選び、3段階の複雑さで4つまたは8つのコードを生成できます。固定したコードは、生成し直しても残ります。F#m7b5のようにコードを直接入力したり、ドラッグで並べ替えたり、移調したりでき、どの変更も元に戻せます。')],
      [t('Change a chord', 'コードを変える'), t('Tap a chord to hear it and see guitar, ukulele and piano shapes. StageWrite suggests what to try instead, from simple swaps to borrowed chords, secondary dominants and tritone substitutions.', 'コードをタップすると音が鳴り、ギター、ウクレレ、ピアノの押さえ方が表示されます。簡単な置き換えから、借用和音、セカンダリードミナント、裏コードまで、別の候補も提案します。')],
      [t('Build the band', 'バンドを組む'), t('Sampled piano, guitars, ukulele, bass and drums. There is a 16-step drum sequencer, a choice of chord rhythms and bass styles, swing, a count-in, a metronome and a four-channel mixer.', 'サンプリング音源のピアノ、ギター、ウクレレ、ベース、ドラムを用意しています。16ステップのドラムシーケンサー、コードのリズムとベースの奏法の選択、スウィング、カウントイン、メトロノーム、4チャンネルのミキサーが使えます。')],
      [t('Learn from the song', '曲から学ぶ'), t('See what each chord does in its key and how the tension moves across the whole song, with tips in plain language.', 'それぞれのコードがキーの中で果たす役割と、曲全体の緊張の動きを確認できます。わかりやすい言葉のヒントも付いています。')],
      [t('Tune up', 'チューニング'), t('A microphone tuner for guitar, bass and ukulele, with reference tones. The audio never leaves your device.', 'マイクを使うギター、ベース、ウクレレ用のチューナーで、基準音も鳴らせます。音声が端末の外に送られることはありません。')],
      [t('Take it with you', '持ち出す'), t('Keep songs in a local library, share one as a link, copy a chord chart, or export the chords, bass and drums as MIDI.', '曲は端末内のライブラリに保存できます。リンクで共有したり、コード譜をコピーしたり、コード、ベース、ドラムをMIDIで書き出したりできます。')]
    ],
    facts: [
      [t('Your data', 'データの保存先'), t('Songs are saved in your browser. You can back them up and restore them as JSON.', '曲はブラウザー内に保存されます。JSONでバックアップと復元ができます。')],
      ['Accounts', none],
      ['Offline', t('Works offline after the first visit, and can be installed like an app.', '一度開けば、その後はオフラインでも使えます。アプリのようにインストールもできます。')],
      ['How it works', t('Ideas come from music-theory rules running on your device. No AI service is involved.', '提案は、端末上で動く音楽理論のルールから生まれます。AIサービスは使っていません。')],
      ['Licence', t('The code is MIT. The instrument samples have their own terms, listed in the repository.', 'コードはMITライセンスです。楽器のサンプル音源には個別の条件があり、リポジトリに記載しています。')]
    ],
    posts: ['making-space-for-musical-ideas'],
    schema: { '@type': 'SoftwareApplication', applicationCategory: 'MultimediaApplication', operatingSystem: 'Web browser' },
    notes: {
      '2.0.0': [
        t('A ground-up rewrite of version 1.6 in React and TypeScript.', 'バージョン1.6を、ReactとTypeScriptで一から書き直しました。'),
        t('Designed for phones first: a bottom tab bar, a floating transport and a chord editor that opens from the bottom of the screen.', 'スマートフォンを第一に設計しました。下部のタブバー、常に手が届く再生コントロール、画面の下から開くコードエディターを備えています。'),
        t('Songs can have several sections, such as verse, chorus and bridge, with repeats.', '曲をヴァース、コーラス、ブリッジなど複数のセクションに分け、繰り返しも設定できます。'),
        t('A new harmony view, a tuner, and song sharing by link.', 'ハーモニーの表示、チューナー、リンクでの曲の共有を加えました。'),
        t('Version 1.6 is still available in the repository.', 'バージョン1.6は、今もリポジトリで公開しています。')
      ]
    }
  },

  academy: {
    title: t('DevFoundy Academy: free courses you practise in the browser — DevFoundy', 'DevFoundy Academy：ブラウザーで手を動かす無料コース — DevFoundy'),
    description: t('Free courses in AI, programming, computer science and creative technology, with code exercises, explained answers and a capstone project in every course.', 'AI、プログラミング、コンピューターサイエンス、クリエイティブ技術の無料コース。コード演習、解説付きの問題、総仕上げの制作課題がすべてのコースに付いています。'),
    lead: t('Read an idea, try it in the browser, then build something with it. The Academy is free and open to everyone.', '考え方を読み、ブラウザーで試し、それを使って何かを作ります。Academyは無料で、誰でも利用できます。'),
    academy: true,
    points: [
      [t('Lessons beside your notes', 'レッスンの隣にメモ'), t('The curriculum, the lesson and your notes sit side by side, with bookmarks and a way back to where you stopped.', 'カリキュラム、レッスン、メモが並んで表示されます。ブックマークを付けられ、前回の続きからも再開できます。')],
      [t('Answers that explain themselves', '理由までわかる解答'), t('Eight kinds of question, from multiple choice to finding a bug. Every wrong option tells you why, and you can try again as often as you like.', '選択式からバグ探しまで、8種類の問題があります。間違えた選択肢にはすべて理由の説明があり、何度でもやり直せます。')],
      [t('Labs to play in', '試せるラボ'), t('Write and run JavaScript, Python and web code. There are also labs for SQL, algorithms, debugging, architecture, prompts and how AI models work.', 'JavaScript、Python、ウェブのコードを書いて実行できます。SQL、アルゴリズム、デバッグ、設計、プロンプト、AIモデルの仕組みを学ぶラボもあります。')],
      [t('A project at the end', '最後は制作課題'), t('Every published course finishes with a capstone project, so you leave with something you made.', '公開中のコースはすべて制作課題で締めくくります。自分で作ったものが手元に残ります。')]
    ],
    facts: [
      ['Accounts', t('Optional. You can learn as a guest, and signing in with Google keeps your progress in your account.', '任意です。ゲストのままで学べます。Googleでログインすると、学習の進み具合がアカウントに保存されます。')],
      ['Your data', t('You can export, import or delete your progress.', '学習の記録は、書き出し、読み込み、削除ができます。')],
      [t('Certificates', '修了証'), t('Records that you completed a course. They are issued by the Academy itself and are not academic or professional qualifications.', 'コースを修了した記録です。Academyが独自に発行するもので、学術的・職業的な資格ではありません。')],
      [t('Courses in progress', '準備中のコース'), t('Shown as an outline and labelled as in development, never as placeholder lessons.', '中身のない仮のレッスンは置かず、「開発中」と明記して概要だけを掲載しています。')]
    ],
    posts: ['rebuilding-devfoundy-academy-a-new-chapter-in-learning', 'what-i-wish-a-free-programming-course-included'],
    schema: { '@type': 'SoftwareApplication', applicationCategory: 'EducationalApplication', operatingSystem: 'Web browser', isAccessibleForFree: true }
  },

  foundycanvas: {
    title: t('FoundyCanvas: an open-source canvas for ideas and plans — DevFoundy', 'FoundyCanvas：アイデアと計画のためのオープンソースのキャンバス — DevFoundy'),
    description: t('Brainstorm on an infinite canvas, turn ideas into tasks, and plan on a board or list. Free, open source and usable without an account.', '無限に広がるキャンバスでアイデアを出し、タスクに変え、ボードや一覧で計画できます。無料のオープンソースで、アカウントなしでも使えます。'),
    lead: t('Plans often start as a mess. FoundyCanvas lets the mess stay on one canvas while parts of it turn into real tasks with dates.', '計画は、散らかったところから始まることが多いものです。FoundyCanvasでは、散らかったままキャンバスに置いておきながら、その一部を期限付きのタスクに変えていけます。'),
    points: [
      [t('Think on a canvas', 'キャンバスで考える'), t('Add ideas, sticky notes and text anywhere, connect them with labelled lines, and grow a mind map from the keyboard: Tab for a branch, Enter for the next one along.', 'アイデア、付箋、テキストを好きな場所に置き、ラベル付きの線でつなげます。Tabで枝を増やし、Enterで隣の枝を作るなど、キーボードだけでマインドマップを広げられます。')],
      [t('Turn ideas into tasks', 'アイデアをタスクに'), t('Convert one idea or a whole branch. Tasks carry a status, priority, dates, subtasks and what they are waiting on.', '一つのアイデアも、枝ごとまとめても変換できます。タスクには、状態、優先度、日付、サブタスク、何を待っているかを設定できます。')],
      [t('Three views, one project', '三つの表示、一つのプロジェクト'), t('See the same work as a canvas, a Kanban board or a task list. A change in one shows up in the others.', '同じ内容を、キャンバス、カンバンボード、タスク一覧で見られます。一つで変更すると、ほかの表示にも反映されます。')],
      [t('Start from a template', 'テンプレートから始める'), t('There are 16 templates for software, education, creative and personal projects, and you can save your own.', 'ソフトウェア、教育、創作、個人用の16種類のテンプレートがあり、自分のテンプレートも保存できます。')],
      [t('Find anything', 'すぐに見つける'), t('A command palette searches every project, node, template and command.', 'コマンドパレットから、すべてのプロジェクト、項目、テンプレート、コマンドを検索できます。')],
      [t('Leave when you want', 'いつでも持ち出せる'), t('Export to PNG, SVG, Markdown, CSV or JSON, or back up everything in one file.', 'PNG、SVG、Markdown、CSV、JSONで書き出せます。すべてを一つのファイルにバックアップすることもできます。')]
    ],
    facts: [
      // The README predates sign-in; the live app offers both choices on its first screen.
      ['Accounts', t('Optional. Without one, everything stays in this browser. Signing in with Google syncs your projects between devices.', '任意です。アカウントなしの場合、すべてこのブラウザー内に保存されます。Googleでログインすると、プロジェクトを端末間で同期できます。')],
      ['Offline', t('Installs like an app and keeps working offline.', 'アプリのようにインストールでき、オフラインでも使えます。')],
      ['Backups', t('Clearing your browser data removes projects that were only saved there, so export a copy now and then.', 'ブラウザーのデータを消去すると、そこにだけ保存したプロジェクトも消えます。ときどき書き出して控えを残してください。')]
    ],
    posts: ['foundycanvas-building-a-workspace-id-actually-use', 'i-want-my-work-to-be-able-to-leave-an-app'],
    schema: { '@type': 'SoftwareApplication', applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', isAccessibleForFree: true },
    undated: { version: '0.1.0', title: t('Foundation: the first public version', 'Foundation：最初の公開バージョン'), why: t('The changelog still marks this version as unreleased, although the app is online.', 'アプリは公開中ですが、更新履歴ではまだ「未リリース」とされています。'), notes: [
      t('Infinite canvas with ideas, tasks, sticky notes and text.', 'アイデア、タスク、付箋、テキストを置ける無限のキャンバス。'),
      t('Mind mapping from the keyboard, with automatic layouts.', 'キーボードでのマインドマップ作成と自動レイアウト。'),
      t('Kanban board and task list that share the canvas data.', 'キャンバスとデータを共有するカンバンボードとタスク一覧。'),
      t('16 templates, a command palette, and import and export.', '16種類のテンプレート、コマンドパレット、読み込みと書き出し。')
    ] }
  },

  foundychess: {
    title: t('FoundyChess: see where your games were decided — DevFoundy', 'FoundyChess：対局の分かれ目がわかる — DevFoundy'),
    description: t('Import a chess game, review every move with Stockfish on your own device, then practise what went wrong. Puzzles, openings and endgames included.', 'チェスの対局を読み込み、端末上のStockfishですべての指し手を振り返り、間違えたところを練習できます。パズル、オープニング、終盤の練習も備えています。'),
    lead: t('Import a game, see the moves that decided it, and practise exactly those. The engine runs on your own device.', '対局を読み込み、勝敗を分けた指し手を見つけて、そこを集中して練習できます。エンジンはお使いの端末上で動きます。'),
    version: '0.1', // "FoundyChess 0.1.0" in the live app's settings, and CHANGELOG.md
    points: [
      [t('Review a game', '対局を振り返る'), t('Every move is classified and explained, with an accuracy from 0 to 100 worked out by a method you can read.', 'すべての指し手を分類して解説します。0から100までの精度も出し、その計算方法は公開しています。')],
      [t('Analyse any position', 'どんな局面も分析'), t('Stockfish 19 shows several lines at once. Add variations and comments, set up a position, and work with FEN and PGN.', 'Stockfish 19が複数の読み筋を同時に示します。変化手順やコメントを加えたり、局面を自由に設定したりでき、FENとPGNに対応しています。')],
      [t('Practise your mistakes', '自分のミスを練習'), t('Turn mistakes from your own games into exercises, alongside calculation practice, opening drills and 21 endgame lessons.', '自分の対局で起きたミスが、そのまま練習問題になります。読みの練習、オープニングの反復、21の終盤レッスンもあります。')],
      [t('Solve puzzles', 'パズルを解く'), t('9,441 puzzles in ten themes, with a daily puzzle, hints and explanations.', '10のテーマに分かれた9,441問のパズル。日替わりパズル、ヒント、解説も付いています。')],
      [t('Learn openings', 'オープニングを学ぶ'), t('Search 3,865 named lines by name or ECO code and build a repertoire to practise.', '名前の付いた3,865の手順を、名前やECOコードで検索できます。自分のレパートリーを作って練習できます。')],
      [t('Play', '対局する'), t('Play a friend on the same device or the computer at seven levels.', '同じ端末で友だちと対局したり、7段階のコンピューターと対戦したりできます。')]
    ],
    facts: [
      ['Import and export', t('Bring in games from Lichess, Chess.com, PGN and FEN.', 'Lichess、Chess.com、PGN、FENから対局を読み込めます。')],
      // The README describes optional Google accounts; the live profile page says they are not connected yet.
      ['Accounts', t('None. The app runs in guest mode, and accounts are not available on the live site yet.', '不要です。ゲストとして使います。公開中のサイトでは、まだアカウント機能を利用できません。')],
      ['Your data', t('Saved in your browser. A backup file moves it to another device.', 'ブラウザー内に保存されます。バックアップファイルを使えば、別の端末に移せます。')]
    ],
    limits: [
      t('There is no online play and no rating. The puzzle level is a practice number.', 'オンライン対戦とレーティングはありません。パズルのレベルは練習用の目安です。')
    ],
    posts: ['chess-video-games-and-the-art-of-thinking-ahead'],
    schema: { '@type': 'SoftwareApplication', applicationCategory: 'GameApplication', operatingSystem: 'Web browser' },
    undated: { version: '0.1.0', title: t('First version, still being shaped', '最初のバージョン（調整中）'), why: t('The changelog marks this version as unreleased, although the app is online.', 'アプリは公開中ですが、更新履歴では「未リリース」とされています。'), notes: [
      t('Live Stockfish 19 analysis and a game review with a documented method.', 'Stockfish 19によるリアルタイム分析と、方法を公開している対局の振り返り。'),
      t('9,441 puzzles, opening search and spaced practice for a repertoire.', '9,441問のパズル、オープニング検索、レパートリーの間隔反復練習。'),
      t('Since then: a redesigned interface on every page, a home screen that suggests what to do next, and new report tabs.', 'その後、すべてのページのデザインを一新し、次にすることを提案するホーム画面と、新しいレポートのタブを加えました。')
    ] }
  },

  'foundy-flashcards': {
    title: t('Foundy Flashcards: free spaced repetition, offline — DevFoundy', 'Foundy Flashcards：オフラインでも使える無料の間隔反復 — DevFoundy'),
    description: t('A free flashcard app with spaced repetition and six study modes. Import notes from Word, PDF or CSV and study offline, with or without an account.', '間隔反復と6つの学習モードを備えた無料の単語カードアプリ。Word、PDF、CSVから教材を読み込み、オフラインでも学べます。アカウントは任意です。'),
    lead: t('Make cards or import the notes you already have, then study a little each day. The app works out which cards are worth seeing again and when.', 'カードを作るか、手元のノートを読み込んで、毎日少しずつ学びます。どのカードをいつ復習するとよいかは、アプリが計算します。'),
    points: [
      [t('Import what you have', '手元の教材を読み込む'), t('Paste text or drop in a TXT, Markdown, Word, PDF or CSV file. Each card is checked on its own, so a few mistakes never block the rest.', 'テキストを貼り付けるか、TXT、Markdown、Word、PDF、CSVのファイルを読み込みます。カードは1枚ずつ確認するので、一部に間違いがあっても残りは問題なく取り込めます。')],
      [t('Study six ways', '6つの学び方'), t('Classic cards, spaced repetition, written answers, multiple choice, a matching game and exams with a time limit.', '基本のカード、間隔反復、記述式、選択式、マッチングゲーム、制限時間付きの試験があります。')],
      [t('Review at the right time', 'ちょうどよい時に復習'), t('Spaced repetition uses FSRS and shows the next interval before you choose how well you knew a card.', '間隔反復にはFSRSを使っています。どのくらい覚えていたかを選ぶ前に、次に出るまでの間隔が表示されます。')],
      [t('Write proper cards', 'しっかりしたカードを作る'), t('Markdown, maths, images, hints, explanations and alternative answers.', 'Markdown、数式、画像、ヒント、解説、別解に対応しています。')],
      [t('Share a deck', 'デッキを共有する'), t('With an account you can share a deck by link or publish it for others to find. People get their own copy and can never edit yours.', 'アカウントがあれば、デッキをリンクで共有したり、ほかの人が探せるように公開したりできます。相手が使うのは自分用のコピーなので、元のデッキを編集されることはありません。')],
      [t('See your progress', '進み具合を見る'), t('Accuracy, streaks, difficult cards and upcoming reviews, all from your own study history.', '正答率、連続記録、苦手なカード、これからの復習量を確認できます。すべて自分の学習履歴に基づいています。')]
    ],
    facts: [
      ['Accounts', t('Optional. Signing in with Google adds sync between devices and deck sharing.', '任意です。Googleでログインすると、端末間の同期とデッキの共有が使えます。')],
      ['Your data', t('Signed out, everything stays in your browser and nothing is sent anywhere.', 'ログインしていないときは、すべてブラウザー内に保存され、どこにも送信されません。')],
      ['Offline', t('Installs like an app. Studying, creating and importing all work offline.', 'アプリのようにインストールできます。学習、作成、読み込みは、どれもオフラインで行えます。')],
      ['Privacy', t('No analytics or trackers.', '解析ツールやトラッカーは使っていません。')]
    ],
    limits: [
      t('Scanned PDFs can’t be read, because they contain pictures of text.', 'スキャンしたPDFは、文字が画像になっているため読み込めません。'),
      t('Written answers are compared as text, so you can always overrule the marking.', '記述式の答えは文字として比べるため、採点結果はいつでも自分で直せます。')
    ],
    posts: ['i-want-my-work-to-be-able-to-leave-an-app'],
    schema: { '@type': 'SoftwareApplication', applicationCategory: 'EducationalApplication', operatingSystem: 'Web browser', isAccessibleForFree: true },
    notes: {
      '1.1.0': [
        t('Five main places instead of a long menu, and one clear next step on Home.', '長いメニューを5つの主要な画面にまとめ、ホームには次にすることを一つだけ示すようにしました。'),
        t('Distraction-free study sessions on phones, with answer buttons in thumb reach.', 'スマートフォンでは学習に集中できる画面になり、回答ボタンは親指の届く位置にあります。'),
        t('Advanced options moved behind “More options”.', '詳しい設定は「More options」にまとめました。'),
        t('Fixed sideways scrolling on small screens and zooming when typing on iPhone.', '小さな画面での横スクロールと、iPhoneでの入力時の拡大を修正しました。')
      ],
      '1.0.0': [
        t('Decks, folders, tags and a card editor with Markdown, maths and images.', 'デッキ、フォルダー、タグと、Markdown、数式、画像に対応したカードエディター。'),
        t('Import from text, Markdown, Word, PDF, CSV and Foundy JSON.', 'テキスト、Markdown、Word、PDF、CSV、Foundy JSONからの読み込み。'),
        t('Six study modes, including FSRS spaced repetition and exams.', 'FSRSによる間隔反復や試験を含む、6つの学習モード。'),
        t('Statistics, complete backups and offline use.', '統計、完全なバックアップ、オフラインでの利用。')
      ]
    },
    undated: { title: t('Accounts, sync and shared decks', 'アカウント、同期、デッキの共有'), why: 'Not yet in a numbered version', notes: [
      t('Optional Google sign-in with sync between devices.', '任意のGoogleログインと、端末間の同期。'),
      t('Private, unlisted and public deck links.', '非公開、限定公開、公開から選べるデッキのリンク。'),
      t('Explore: search and preview decks other people have published.', 'Explore：ほかの人が公開したデッキを検索してプレビューできます。')
    ] }
  },

  sleeve: {
    title: t('Sleeve: a journal for the music you hear — DevFoundy', 'Sleeve：聴いた音楽を残す日記 — DevFoundy'),
    description: t('Rate songs and albums from 0 to 10, keep notes, and look back on what you listened to. Sleeve needs no account and keeps your ratings in your browser.', '曲やアルバムを0〜10点で評価し、メモを残し、聴いてきた音楽を振り返れます。アカウントは不要で、評価はブラウザー内に保存されます。'),
    lead: t('A place to decide what you think of a record and remember it later. Search, score it out of ten, write a line about why.', '作品をどう感じたかを決めて、あとから思い出すための場所です。検索して、10点満点で評価し、理由をひとこと書き残せます。'),
    version: null, // No version is stated in the live app, and package.json says 0.1.0
    points: [
      [t('Rate precisely', '細かく評価する'), t('Score songs and albums from 0 to 10 in steps of 0.1, add notes and mark favourites.', '曲やアルバムを0から10まで0.1刻みで評価し、メモやお気に入りを残せます。')],
      [t('Find something new', '新しい音楽に出会う'), t('Search Apple Music, explore a shuffled mix by genre, or roll a random song. Paste a Spotify link to rate that instead.', 'Apple Musicを検索したり、ジャンル別のシャッフルを楽しんだり、ランダムに1曲を選んだりできます。Spotifyのリンクを貼り付けて評価することもできます。')],
      [t('Rate what you played', '再生した曲を評価する'), t('Connect Last.fm or import your Spotify listening history, then rate those songs in one tap.', 'Last.fmと連携するか、Spotifyの再生履歴を読み込めば、聴いた曲をワンタップで評価できます。')],
      [t('Make a recap', '振り返りカードを作る'), t('A picture of your month, your year or everything so far, sized for a story.', '月間、年間、またはこれまでのまとめを、ストーリーに合うサイズの画像にできます。')],
      [t('Compare taste', '好みを比べる'), t('Share a link with your top 40 records and see how closely a friend agrees. Your notes are never included.', '上位40作品を載せたリンクを共有して、友だちとどのくらい好みが合うかを確かめられます。メモが含まれることはありません。')]
    ],
    facts: [
      ['Accounts', none],
      ['Your data', t('Ratings and notes stay in this browser. Clearing its data removes them.', '評価とメモはこのブラウザー内に保存されます。ブラウザーのデータを消去すると、これらも消えます。')],
      ['Backups', t('Export and restore as JSON, or export CSV for a spreadsheet.', 'JSONで書き出しと復元ができます。表計算ソフト用にCSVでも書き出せます。')],
      ['Offline', t('Your collection is local, but search and artwork need an internet connection.', 'コレクションは端末内にありますが、検索とジャケット画像の表示にはインターネット接続が必要です。')]
    ],
    posts: ['why-i-build-things-nobody-asked-for'],
    schema: { '@type': 'SoftwareApplication', applicationCategory: 'MultimediaApplication', operatingSystem: 'Web browser' }
  },

  kineticform: {
    title: t('KineticForm: plan, log and repeat your workouts — DevFoundy', 'KineticForm：トレーニングを計画し、記録し、続ける — DevFoundy'),
    description: t('A workout planner that logs sets, reps and weight, runs your rest timer and keeps your history on your device. Open source, with no account or subscription.', 'セット、回数、重量を記録し、休憩を計り、履歴を端末内に残すトレーニング計画アプリ。オープンソースで、アカウントも定期購入も不要です。'),
    lead: t('Open it, see today’s workout, press start. KineticForm keeps the plan, the timer and the history out of your way while you train.', '開けば今日のメニューがあり、あとは始めるだけです。計画、タイマー、履歴は、トレーニングの邪魔にならないように支えます。'),
    points: [
      [t('Log every set', 'セットごとに記録'), t('Sets, reps and weight, with warm-ups, what you did last time and an automatic rest timer you can pause or extend.', 'セット数、回数、重量を記録できます。ウォームアップや前回の内容も確認でき、休憩タイマーは自動で始まり、一時停止や延長もできます。')],
      [t('Build your own routine', '自分のメニューを作る'), t('Order, duplicate and annotate exercises from a searchable library of 47, or add your own.', '検索できる47種目から選んで、並べ替え、複製、メモの追加ができます。自分の種目も加えられます。')],
      [t('Import a plan', '計画を読み込む'), t('Bring in a PDF, Word document or pasted text, and check each line before it is saved.', 'PDF、Word文書、貼り付けたテキストを読み込み、保存する前に1行ずつ確認できます。')],
      [t('Keep a schedule', '予定を立てる'), t('Set recurring days and start the workout from the calendar. You can add chosen sessions to Google Calendar.', '曜日ごとの予定を設定し、カレンダーからそのままトレーニングを始められます。選んだ予定をGoogleカレンダーに追加することもできます。')],
      [t('Look back', '振り返る'), t('Volume trends, personal bests and a full history.', '総負荷量の推移、自己ベスト、すべての履歴を確認できます。')]
    ],
    facts: [
      ['Accounts', t('None needed, and no subscription.', 'アカウントも定期購入も必要ありません。')],
      ['Your data', t('Stored on your device, not in the cloud. Export a JSON backup before you change phone or clear your browser.', 'クラウドではなく、端末内に保存されます。機種変更やブラウザーのデータ消去の前に、JSONでバックアップを書き出してください。')],
      ['Works on', t('The web, with Expo builds set up for iOS and Android.', 'ウェブで使えます。iOSとAndroid向けのExpoの設定も用意しています。')]
    ],
    limits: [
      t('Calendar sync goes one way: changes you make in Google Calendar don’t come back to KineticForm.', 'カレンダーの同期は一方向です。Googleカレンダーで加えた変更は、KineticFormには反映されません。')
    ],
    posts: ['learning-to-code-when-you-already-have-an-idea'],
    schema: { '@type': 'SoftwareApplication', applicationCategory: 'HealthApplication', operatingSystem: 'Web browser', isAccessibleForFree: true }
  },

  foundyfit: {
    title: t('FoundyFit: a playful, private activity tracker — DevFoundy', 'FoundyFit：楽しく続くプライベートな活動記録 — DevFoundy'),
    description: t('Track workouts and activities, plan your week and keep a private wellness journal, in English, Japanese or Thai. Everything stays on your device.', 'トレーニングや活動を記録し、1週間の予定を立て、自分だけの体調日記を付けられます。日本語、英語、タイ語に対応し、データはすべて端末内に残ります。'),
    lead: t('FoundyFit rewards showing up, variety and rest. It never scores your body, your food or the workouts you missed, and its mascot never looks sad.', 'FoundyFitが評価するのは、続けること、いろいろ試すこと、休むことです。体型や食事、休んだ日を採点することはなく、マスコットが悲しい顔をすることもありません。'),
    points: [
      [t('Plan on a calendar', 'カレンダーで計画'), t('Month, week, day and agenda views, with recurring activities. Export your plans to your phone’s calendar to get reminders when the app is closed.', '月、週、日、予定リストの表示があり、繰り返しの活動にも対応しています。予定をスマートフォンのカレンダーに書き出せば、アプリを閉じていても通知が届きます。')],
      [t('Log a workout', 'トレーニングを記録'), t('More than 60 exercises, your own routines, and live sessions with a timer.', '60種類以上の種目、自分のメニュー、タイマー付きのセッションが使えます。')],
      [t('Check in with yourself', '自分の調子を確かめる'), t('An optional journal for sleep, hydration, energy, mood and soreness, with charts to compare weeks.', '睡眠、水分、元気、気分、筋肉痛を任意で記録でき、グラフで週ごとに比べられます。')],
      [t('Play along', '遊びながら続ける'), t('Levels, 46 achievements, challenges and coins to dress up Foundy. No real money and no loot boxes, and leaving a challenge is always free.', 'レベル、46の実績、チャレンジがあり、コインでFoundyを着せ替えできます。課金もガチャもなく、チャレンジはいつでもやめられます。')],
      [t('Bring your history', 'これまでの記録を取り込む'), t('Import workouts from an Apple Health export. The file is read on your device.', 'Appleヘルスケアから書き出したファイルで、ワークアウトを取り込めます。ファイルは端末上で読み取ります。')]
    ],
    facts: [
      ['Your data', t('Stored on your device, with backup and restore, and export to CSV and JSON.', '端末内に保存されます。バックアップと復元、CSVとJSONでの書き出しに対応しています。')],
      ['Offline', t('Works offline after the first load, and can be added to a home screen.', '一度読み込めばオフラインで使え、ホーム画面にも追加できます。')],
      ['Languages', t('English, Japanese and Thai.', '英語、日本語、タイ語。')],
      ['Accounts', t('None. Everything stays on one device.', 'ありません。すべて一つの端末の中に残ります。')]
    ],
    limits: [
      t('FoundyFit is not a medical device and gives no medical advice.', 'FoundyFitは医療機器ではなく、医学的な助言は行いません。'),
      t('It can’t read Apple Health live. That would need a native app, so it imports an export file instead.', 'Appleヘルスケアのデータをリアルタイムで読み取ることはできません。それにはネイティブアプリが必要なため、書き出したファイルを取り込む方式にしています。')
    ],
    posts: ['i-don-t-want-a-streak-to-decide-whether-i-enjoy-something'],
    schema: { '@type': 'SoftwareApplication', applicationCategory: 'HealthApplication', operatingSystem: 'Web browser' },
    notes: {
      '1.1.0': [
        t('The whole app in Japanese and Thai, including notifications.', '通知も含めて、アプリ全体が日本語とタイ語に対応しました。'),
        t('Export plans to a calendar app, so reminders arrive while FoundyFit is closed.', '予定をカレンダーアプリに書き出せるようになり、FoundyFitを閉じていても通知が届きます。'),
        t('Import workouts from an Apple Health export, without duplicates.', 'Appleヘルスケアの書き出しファイルから、重複なくワークアウトを取り込めます。'),
        t('A workout needs at least one finished set before it counts.', 'セットを一つ以上終えないと、トレーニングを完了できないようにしました。')
      ],
      '1.0.0': [
        t('A dashboard you can rearrange, an activity calendar and a workout logger.', '並べ替えられるダッシュボード、活動カレンダー、トレーニングの記録。'),
        t('A private wellness journal with charts.', 'グラフ付きの、自分だけの体調日記。'),
        t('Achievements, challenges, and Foundy the mascot.', '実績、チャレンジ、マスコットのFoundy。'),
        t('Installs like an app and works offline.', 'アプリのようにインストールでき、オフラインでも使えます。')
      ]
    }
  },

  foundyledger: {
    title: t('FoundyLedger: a personal ledger that checks itself — DevFoundy', 'FoundyLedger：記録のずれに気づける家計簿 — DevFoundy'),
    description: t('Record spending, income and transfers by hand, then reconcile them against your real balances. FoundyLedger never connects to your bank.', '支出、収入、振替を手で記録し、実際の残高と照合できます。FoundyLedgerが銀行に接続することはありません。'),
    lead: t('You enter what you spent. FoundyLedger works out every balance, compares it with the real one, and points at the entries that don’t add up.', '使ったお金を入力すると、FoundyLedgerがすべての残高を計算し、実際の残高と比べて、つじつまの合わない記録を示します。'),
    also: ['FoundyFlow'],
    points: [
      [t('Record everything', 'すべて記録する'), t('Income, expenses, transfers and refunds across bank accounts, cash and e-wallets, with Thai bank presets.', '銀行口座、現金、電子ウォレットの収入、支出、振替、返金を記録できます。タイの銀行のプリセットもあります。')],
      [t('Reconcile', '照合する'), t('The Audit Centre shows how a balance was reached, runs ten consistency checks, and keeps a before-and-after history of changes.', '監査センターでは、残高の内訳を示し、10項目の整合性チェックを行い、変更前後の履歴を残します。')],
      [t('Plan ahead', '先を見通す'), t('Budgets with warning levels, and recurring items that are only recorded once you confirm them.', '警告ラインを設定できる予算と、確認して初めて記録される定期的な支払いを管理できます。')],
      [t('Understand the month', '1か月を理解する'), t('Spending by category and merchant, cash flow and eight kinds of report, to print or export as CSV.', 'カテゴリー別・店舗別の支出、お金の流れ、8種類のレポートを確認でき、印刷やCSVでの書き出しもできます。')]
    ],
    facts: [
      // The README's local mode needs a build without Firebase; the live site offers sign-in or the demo.
      ['Accounts', t('The live app asks you to sign in with Google. You can explore a demo with made-up data first.', '公開中のアプリでは、Googleでのログインが必要です。先に、架空のデータを使ったデモを試せます。')],
      ['Your data', t('Stored in Google Firebase under your account. It is not end-to-end encrypted, so Google and I could technically access it.', 'アカウントごとにGoogle Firebaseへ保存されます。エンドツーエンドの暗号化ではないため、技術的にはGoogleと私がアクセスできます。')],
      ['Privacy', t('It never asks for bank logins, PINs or one-time codes. The site uses Open Domains to count page views.', '銀行のログイン情報、暗証番号、ワンタイムコードを尋ねることはありません。ページの閲覧数はOpen Domainsで計測しています。')],
      ['Backups', t('Export everything as JSON, with an encrypted option, and delete your account data whenever you like.', 'すべてをJSONで書き出せ、暗号化もできます。アカウントのデータはいつでも削除できます。')],
      [t('Name', '名前'), t('The repository is called FoundyFlow. FoundyLedger is the app inside it.', 'リポジトリの名前はFoundyFlowで、その中のアプリがFoundyLedgerです。')]
    ],
    posts: ['where-is-my-work-actually-being-saved'],
    schema: { '@type': 'SoftwareApplication', applicationCategory: 'FinanceApplication', operatingSystem: 'Web browser' },
    undated: { version: '0.1.0', title: t('First release', '最初のリリース'), why: t('The changelog lists this release without a date.', '更新履歴に、このリリースの日付は記載されていません。'), notes: [
      t('Accounts, transactions, budgets, recurring items and reports.', '口座、取引、予算、定期的な項目、レポート。'),
      t('An Audit Centre with reconciliation and ten consistency checks.', '残高の照合と10項目の整合性チェックを行う監査センター。'),
      t('Google sign-in with sync, encrypted backups and a demo mode.', 'Googleログインによる同期、暗号化バックアップ、デモモード。')
    ] }
  },

  timemachine: {
    title: t('Project Timemachine: walk through history in 3D — DevFoundy', 'Project Timemachine：3Dで歴史を歩く — DevFoundy'),
    description: t('A first-person time-travel game for the browser. Visit the last dinosaurs, Giza, Athens, Rome, 1920s New York, Tokyo and an imagined 2200.', 'ブラウザーで遊べる一人称視点のタイムトラベルゲーム。恐竜時代の終わり、ギザ、アテネ、ローマ、1920年のニューヨーク、東京、そして想像上の2200年を訪れます。'),
    lead: t('You start in a laboratory, pick a year on the timeline and step into it. Ten places, from 66 million years ago to a 2200 I made up.', '研究室から始まり、年表で年を選んで、その時代へ踏み出します。6600万年前から、私が想像した2200年まで、10の場所があります。'),
    points: [
      [t('Ten eras', '10の時代'), t('The age of dinosaurs, Giza, Athens, Rome, a medieval town, a Japanese castle town, London in 1850, New York in 1920, Tokyo in 2026, and a fictional 2200.', '恐竜の時代、ギザ、アテネ、ローマ、中世の町、日本の城下町、1850年のロンドン、1920年のニューヨーク、2026年の東京、そして架空の2200年。')],
      [t('Honest about history', '歴史に正直に'), t('Every discovery is labelled as evidence, reconstruction or speculation, so you know what is known and what is a guess.', 'すべての発見に「証拠」「復元」「推測」のどれかが付いています。わかっていることと推測とを見分けられます。')],
      [t('Look around', '見て回る'), t('Examine and collect things, fill a journal, and stop for a photo.', 'ものを調べたり集めたりして日誌を埋め、立ち止まって写真を撮れます。')],
      [t('Made in code', 'コードだけで制作'), t('The buildings, textures and sounds are generated by the game itself. No models or audio files are downloaded.', '建物、質感、音は、すべてゲーム自身が生成します。モデルや音声ファイルはダウンロードしません。')]
    ],
    facts: [
      ['Controls', t('Keyboard and mouse: WASD to walk, E to examine, T for the timeline.', 'キーボードとマウスで操作します。WASDで歩き、Eで調べ、Tで年表を開きます。')],
      ['What you need', t('A browser with WebGL 2. Graphics can be set from Low to Ultra.', 'WebGL 2に対応したブラウザーが必要です。画質はLowからUltraまで選べます。')],
      ['Saved progress', onDevice]
    ],
    posts: ['why-i-want-to-try-game-development-again'],
    schema: { '@type': 'VideoGame', gamePlatform: 'Web browser', genre: 'Exploration', playMode: 'SinglePlayer', applicationCategory: 'GameApplication', operatingSystem: 'Web browser' },
    notes: {
      '1.0.0': [
        t('All ten eras can be visited from the timeline in the laboratory.', '研究室の年表から、10の時代すべてを訪れることができます。'),
        t('Discoveries labelled as evidence, reconstruction or speculation.', '発見には「証拠」「復元」「推測」の区別を付けました。'),
        t('A journal, a photo mode, and graphics settings from Low to Ultra.', '日誌、フォトモード、LowからUltraまでの画質設定。')
      ]
    }
  },

  'little-world': {
    title: t('Little World: a town, a city and an Earth to shape — DevFoundy', 'Little World：町と都市と地球を動かす — DevFoundy'),
    description: t('A browser sandbox with residents who have routines and memories, a city builder and an Earth strategy map. Free of accounts and language models.', '日課や記憶を持つ住民、都市づくり、地球の戦略マップがあるブラウザーのサンドボックス。アカウントも言語モデルも使いません。'),
    lead: t('A small world that carries on without you. Residents have routines and remember things, and you can change the weather to see what they do.', 'あなたがいなくても動き続ける小さな世界です。住民には日課があり、出来事を覚えています。天気を変えて、どう過ごすか眺めることもできます。'),
    also: ['AI Town', 'Little World / AI Town'],
    points: [
      [t('A town', '町'), t('Residents with needs, relationships, memories and profiles you can edit. Plant, heal, and speed time up or slow it down.', '欲求、人間関係、記憶を持つ住民がいて、プロフィールは編集できます。植物を植え、傷を癒やし、時間の流れも変えられます。')],
      [t('A city', '都市'), t('Build, upgrade, research and set policy. There are pets.', '建設、改良、研究を進め、政策を決められます。ペットもいます。')],
      [t('An Earth', '地球'), t('Choose a country and look after its cities, trade and diplomacy on real geography.', '国を選び、実際の地理をもとにした地図の上で、都市、貿易、外交を担います。')]
    ],
    facts: [
      ['How it works', t('Everything follows rules that run in your browser. Despite the repository’s name, AI Town, it doesn’t call a language model.', 'すべてブラウザー内のルールで動きます。リポジトリ名は「AI Town」ですが、言語モデルは呼び出しません。')],
      ['Saved progress', t('In this browser. Clearing its data removes your saves, and there is no cloud sync.', 'このブラウザー内に保存されます。データを消去するとセーブも消えます。クラウド同期はありません。')],
      [t('Fact and fiction', '事実と創作'), t('The map is real. The resources, armies, diplomacy and conflicts are made up and predict nothing.', '地図は実際のものです。資源、軍隊、外交、紛争は創作で、何かを予測するものではありません。')]
    ],
    schema: { '@type': 'VideoGame', gamePlatform: 'Web browser', genre: 'Simulation', playMode: 'SinglePlayer', applicationCategory: 'GameApplication', operatingSystem: 'Web browser' }
  },

  midpoint: {
    title: t('Midpoint: a fairer place to meet — DevFoundy', 'Midpoint：みんなに公平な集合場所 — DevFoundy'),
    description: t('Enter where everyone is coming from and get real cafés, parks and stations, ranked by how fair the travel time is for the whole group.', '全員の出発地点を入力すると、実在するカフェ、公園、駅を、移動時間の公平さの順に提案します。'),
    lead: t('The middle of a map is rarely the fairest place to meet. Midpoint ranks real places by how long each person would actually travel.', '地図の真ん中が、いちばん公平な集合場所とは限りません。Midpointは、一人ひとりの実際の移動時間をもとに、実在の場所を順位付けします。'),
    points: [
      [t('Two people or more', '二人から'), t('Drop pins or search for landmarks, one for each person.', '一人ずつ、地図にピンを置くか、目印になる場所を検索します。')],
      [t('Real places', '実在する場所'), t('Suggestions are stations, cafés and parks from OpenStreetMap.', 'OpenStreetMapにある駅、カフェ、公園を候補として表示します。')],
      [t('Fair by time', '時間で見る公平さ'), t('Places are ranked by travel time for the group, instead of straight-line distance.', '直線距離ではなく、グループ全体の移動時間で順位を付けます。')]
    ],
    facts: [
      ['Works on', t('The website is live. The repository also has an Expo app for iOS and Android with the same features.', 'ウェブサイトを公開しています。リポジトリには、同じ機能を持つiOSとAndroid向けのExpoアプリもあります。')],
      ['What you need', t('An internet connection. Searches go to a small server that looks up places and routes.', 'インターネット接続が必要です。検索は、場所と経路を調べる小さなサーバーで行います。')]
    ],
    limits: [
      t('The server goes to sleep when nobody is using it, so the first search can take up to a minute.', '誰も使っていないとサーバーが休止するため、最初の検索には1分ほどかかることがあります。')
    ],
    schema: { '@type': 'SoftwareApplication', applicationCategory: 'TravelApplication', operatingSystem: 'Web browser' }
  },

  debateai: {
    title: t('DebateAI: prepare a speech that fits the clock — DevFoundy', 'DebateAI：持ち時間に合うスピーチを準備 — DevFoundy'),
    description: t('Turn a debate motion into a strategy and a speech timed to your slot. Try the fixed sample online, or connect your own model to use any topic.', 'ディベートの論題を、戦略と持ち時間に合ったスピーチに変えます。オンラインで固定のサンプルを試すか、自分のモデルを接続して好きな論題で使えます。'),
    lead: t('Give it the motion, your side and how long you have. It compares strategies, tests the likely replies, and writes something you can say out loud.', '論題、立場、持ち時間を伝えると、戦略を比べ、予想される反論を検討し、声に出して話せる原稿を書きます。'),
    version: '0.1', // "What ships in v0.1" in the README
    points: [
      [t('Timed to the second', '持ち時間に合わせる'), t('Any length from 10 seconds to 30 minutes, at your speaking pace, with a timer for practice.', '10秒から30分まで、話す速さに合わせた長さにできます。練習用のタイマーも付いています。')],
      [t('Three depths', '3段階の深さ'), t('Quick, Strong and Overkill. The deeper modes review the arguments and the finished speech before showing it.', 'Quick、Strong、Overkillの3段階です。深いモードでは、論点と完成した原稿を見直してから表示します。')],
      [t('Remembers the round', '前のラウンドを覚える'), t('Earlier speeches carry over, so a rebuttal answers what was really said.', 'これまでのスピーチを引き継ぐので、実際の発言に対する反論を組み立てられます。')],
      [t('Revise it', '書き直す'), t('Ask for shorter, longer, simpler, more formal or stronger, then export the result as text, Markdown or JSON.', '短く、長く、やさしく、改まった調子に、より強くと書き直せます。結果はテキスト、Markdown、JSONで書き出せます。')]
    ],
    facts: [
      ['What you need', t('For your own topics, run it on your computer with Ollama, an eligible ChatGPT plan, or an OpenAI API key.', '自分の論題で使うには、お使いのコンピューターで動かし、Ollama、対象のChatGPTプラン、またはOpenAIのAPIキーを接続します。')],
      [t('The online demo', 'オンラインデモ'), t('A prewritten sample about space exploration. It isn’t an AI and can’t answer other topics.', '宇宙開発を題材にした、あらかじめ書かれたサンプルです。AIではないため、ほかの論題には答えられません。')],
      ['Your data', t('Debates are saved in your browser. Your text goes only to the model you choose.', 'ディベートはブラウザー内に保存されます。入力した文章が送られるのは、選んだモデルだけです。')]
    ],
    limits: [
      t('It doesn’t look up evidence or check facts. Verify anything you plan to say.', '証拠を探したり、事実を確認したりはしません。話す内容は必ずご自身で確かめてください。')
    ],
    schema: { '@type': 'SoftwareApplication', applicationCategory: 'EducationalApplication', operatingSystem: 'Web browser' },
    undated: { version: '0.1', title: t('First version', '最初のバージョン'), why: t('The README describes this version without a release date.', 'READMEにこのバージョンの説明はありますが、リリース日は記載されていません。'), notes: [
      t('Quick, Strong and Overkill modes, with speeches from 10 seconds to 30 minutes.', 'Quick、Strong、Overkillの各モードと、10秒から30分までのスピーチ。'),
      t('Works with Ollama, a ChatGPT account or an OpenAI API key when run locally.', '手元のコンピューターで動かすと、Ollama、ChatGPTアカウント、OpenAIのAPIキーに対応します。')
    ] }
  },

  jarvis: {
    title: t('JARVIS: a personal assistant that runs on your Mac — DevFoundy', 'JARVIS：Macの中で動くパーソナルアシスタント — DevFoundy'),
    description: t('Chat with it, talk to it, and ask it to remember things. JARVIS runs on your Mac and keeps your conversations, notes and memories there.', '文字でも声でもやり取りでき、覚えておいてほしいことも頼めます。JARVISはMac上で動き、会話、メモ、記憶をMacの中に保存します。'),
    lead: t('An experiment in having an assistant of my own. It runs on a Mac, answers by text or voice, and shows some answers as maps, weather and small tools.', '自分だけのアシスタントを持つための実験です。Mac上で動き、文字や音声で答え、内容によっては地図、天気、小さなツールで見せてくれます。'),
    points: [
      [t('Talk to it', '話しかける'), t('Speech is recognised on your Mac. Live voice lets you go back and forth without touching the keyboard.', '音声認識はMac上で行います。ライブ音声を使えば、キーボードに触れずに会話を続けられます。')],
      [t('Ask it to remember', '覚えてもらう'), t('Memories and notes can be searched, edited and deleted. Only what is relevant is sent with a question.', '記憶とメモは、検索、編集、削除ができます。質問と一緒に送られるのは、関係のある内容だけです。')],
      [t('More than text', '文字だけではない答え'), t('Weather, maps, photos, timers, checklists, calculators and a planner. You can turn each one off.', '天気、地図、写真、タイマー、チェックリスト、計算機、プランナーで答えます。それぞれオフにもできます。')],
      [t('Choose the model', 'モデルを選ぶ'), t('Connect a ChatGPT account, or run a local model with Ollama so the thinking happens on your Mac.', 'ChatGPTアカウントを接続するか、Ollamaでローカルのモデルを動かせます。後者なら、処理もMac上で行われます。')]
    ],
    facts: [
      ['What you need', t('A Mac with Apple silicon, Node.js 22.9 or newer, and one AI connection. Windows and Linux are not supported.', 'Appleシリコン搭載のMac、Node.js 22.9以降、AIへの接続が一つ必要です。WindowsとLinuxには対応していません。')],
      [t('The web interface', 'ウェブ版の画面'), t('The page online is only the front. It has to be paired with JARVIS running on your Mac.', 'オンラインのページは表側の画面だけです。Mac上で動いているJARVISとペアリングする必要があります。')],
      ['Your data', t('Conversations, notes and voice recordings stay on your Mac. With a ChatGPT account, your messages are sent to OpenAI.', '会話、メモ、音声の録音はMacの中に残ります。ChatGPTアカウントを使う場合、メッセージはOpenAIに送信されます。')]
    ],
    limits: [
      t('It can’t read email, calendars or files on your computer, or control other apps.', 'メール、カレンダー、コンピューター内のファイルを読んだり、ほかのアプリを操作したりはできません。'),
      t('Timers only ring while the page is open.', 'タイマーが鳴るのは、ページを開いている間だけです。')
    ],
    schema: { '@type': 'SoftwareApplication', applicationCategory: 'UtilitiesApplication', operatingSystem: 'macOS' },
    notes: {
      '0.5.0': [
        t('Replies stream in as they are written, and can be stopped, retried or edited.', '返答が書かれながら表示されるようになり、途中で止めたり、やり直したり、編集したりできます。'),
        t('Voice adapts to background noise and answers faster.', '音声が周囲の雑音に合わせて調整され、応答も速くなりました。'),
        t('A first-run setup, one-click diagnostics and simpler settings.', '初回の設定ガイド、ワンクリックの診断、わかりやすくなった設定。'),
        t('Saved chats are never deleted, and a damaged file is set aside and recovered from.', '保存した会話が削除されることはなく、壊れたファイルは別に保管したうえで復旧します。')
      ]
    }
  },

  kineticpeak: {
    title: t('KineticPeak: a weightlifting tracker with leagues — DevFoundy', 'KineticPeak：リーグ制のウエイトトレーニング記録 — DevFoundy'),
    description: t('Log your sets, celebrate personal records, see which muscles you trained and climb a league built from your own lifting. Try the web preview.', 'セットを記録し、自己ベストを祝い、鍛えた筋肉を確かめ、自分の記録だけでリーグを上っていけます。ウェブ版のプレビューを試せます。'),
    lead: t('A lifting log with a bit of a game around it. Your own volume, consistency and strength move you from Bronze towards Platinum.', 'ゲームの要素を少し加えたトレーニング日誌です。自分の総負荷量、頻度、筋力に応じて、ブロンズからプラチナへと上がっていきます。'),
    points: [
      [t('Log as you lift', '持ち上げながら記録'), t('Search for an exercise, log the set, and the rest timer starts by itself. Volume updates while you train.', '種目を検索してセットを記録すると、休憩タイマーが自動で始まります。総負荷量はトレーニング中に更新されます。')],
      [t('See what you trained', '鍛えた場所を見る'), t('The Physique Map colours the muscles you have worked recently.', 'フィジークマップで、最近使った筋肉が色分けされます。')],
      [t('Climb a league', 'リーグを上る'), t('Your tier comes from your own training. A new personal record gets confetti.', 'ランクは自分のトレーニングだけで決まります。自己ベストを更新すると紙吹雪が舞います。')]
    ],
    facts: [
      ['Your data', t('Workouts stay on your device, and the app works offline.', 'トレーニングの記録は端末内に残り、オフラインでも使えます。')],
      ['Works on', t('It is made for phones and runs in Expo Go. The web version is a preview.', 'スマートフォン向けに作っていて、Expo Goで動きます。ウェブ版はプレビューです。')]
    ],
    limits: [
      t('The web preview has no vibration or rest-timer notifications.', 'ウェブ版のプレビューでは、振動と休憩タイマーの通知は使えません。'),
      t('Group leaderboards need a server that isn’t running by default, so that section shows as not connected.', 'グループのランキングには、通常は動いていないサーバーが必要です。そのため、この部分は未接続と表示されます。')
    ],
    posts: ['from-playing-games-to-designing-one'],
    schema: { '@type': 'SoftwareApplication', applicationCategory: 'HealthApplication', operatingSystem: 'iOS, Android, Web browser' }
  },

  'first-website': {
    title: t('Build & Deploy Your First Website: a free workbook — DevFoundy', 'はじめてのウェブサイトを作って公開しよう：無料ワークブック — DevFoundy'),
    description: t('A free 55-page beginner workbook. Build a responsive portfolio with HTML, CSS and JavaScript, then publish it with GitHub Pages. No experience needed.', '55ページの無料の初心者向けワークブック。HTML、CSS、JavaScriptでレスポンシブなポートフォリオを作り、GitHub Pagesで公開します。経験は不要です。'),
    lead: t('One small portfolio site, built in nine steps, from an empty-looking page to a real address you can send to someone.', '小さなポートフォリオサイトを一つ、9つのステップで作ります。何もないようなページから、人に送れる本物のアドレスまで進みます。'),
    points: [
      [t('A 55-page workbook', '55ページのワークブック'), t('Modules on structure, styling, responsive design, JavaScript, Git and publishing. The guided part is planned for two to three hours.', '構造、装飾、レスポンシブデザイン、JavaScript、Git、公開を順番に学びます。解説に沿って進める部分は2〜3時間の想定です。')],
      [t('Files to compare with', '見比べられるファイル'), t('Starter files and a finished checkpoint for each stage, for when something doesn’t work.', 'ひな形のファイルと、各段階の完成版があります。うまくいかないときに見比べられます。')],
      [t('A real result', '本物の成果'), t('The finished site has a light and dark theme, a mobile menu, project filters, and works with a keyboard.', '完成するサイトには、明暗のテーマ、モバイルメニュー、作品の絞り込みがあり、キーボードでも操作できます。')],
      [t('Practice and references', '練習と早見表'), t('Challenges, a final project with a checklist, and cheat sheets for HTML, CSS and Git.', '練習問題、チェックリスト付きの最終課題、HTML・CSS・Gitの早見表が付いています。')]
    ],
    facts: [
      ['What you need', t('A computer, a code editor, a modern browser, Git and a GitHub account.', 'パソコン、コードエディター、新しいブラウザー、Git、GitHubアカウントが必要です。')],
      ['Languages', t('English and Japanese.', '英語と日本語。')],
      ['Licence', t('Free to read. The licence for reusing or sharing the files has not been settled yet.', '無料で読めます。ファイルの再利用や再配布に関するライセンスは、まだ決まっていません。')]
    ],
    posts: ['what-i-wish-a-free-programming-course-included'],
    schema: { '@type': 'Course', isAccessibleForFree: true, educationalLevel: 'Beginner', inLanguage: ['en', 'ja'], teaches: ['HTML', 'CSS', 'JavaScript', 'Git', 'GitHub Pages'] }
  },

  frontlines: {
    title: t('Frontlines: a strategy game in development — DevFoundy', 'Frontlines：開発中のストラテジーゲーム — DevFoundy'),
    description: t('A real-time strategy game I am building, about controlling units, taking territory and fighting tactical battles. There is nothing to play yet.', 'ユニットを動かし、領土を取り、戦術的に戦う、開発中のリアルタイムストラテジーゲームです。まだ遊べるものはありません。'),
    lead: t('My ongoing attempt at a real-time strategy game: moving units, capturing territory, and making the systems underneath hold together.', 'リアルタイムストラテジーゲームへの、進行中の挑戦です。ユニットを動かし、領土を獲得し、その下で動く仕組みを一つにまとめようとしています。'),
    also: ['Frontline'],
    noLink: t('There is no public build or repository to open yet, so this page has no button.', '公開中のビルドやリポジトリはまだないため、このページにはボタンがありません。'),
    posts: ['why-i-want-to-try-game-development-again', 'beyond-development-learning-the-business-of-making-games'],
    schema: { '@type': 'VideoGame', genre: 'Real-time strategy', creativeWorkStatus: 'In development' }
  },

  'stagecue-iem': {
    title: t('StageCue IEM: cues and click tracks for live bands — DevFoundy', 'StageCue IEM：ライブバンドのためのキューとクリック — DevFoundy'),
    description: t('An offline desktop system for cues, click and backing tracks at live shows, written in Rust. In development, and not ready for a real stage.', 'ライブでキュー、クリック、バッキングトラックを扱う、Rust製のオフライン向けデスクトップシステム。開発中で、本番のステージではまだ使えません。'),
    lead: t('A desktop system for the things a live band hears and the audience doesn’t: cues, a click and backing tracks. It is built to work without the internet.', 'ライブバンドには聞こえて、客席には聞こえないもの、つまりキュー、クリック、バッキングトラックのためのデスクトップシステムです。インターネットなしで動くように作っています。'),
    points: [
      [t('Map the song', '曲を組み立てる'), t('Edit sections, tempo changes, ramps and pickups, starting from one of three templates.', '3つのテンプレートをもとに、セクション、テンポの変化、弱起を編集できます。')],
      [t('Plan the set', 'セットを準備する'), t('A setlist, a mixer with routing checks, and a separate view for performing.', 'セットリスト、配線の確認ができるミキサー、演奏用の専用画面があります。')],
      [t('Keep it safe', '失わないために'), t('Projects are saved atomically, with backups and recovery snapshots.', 'プロジェクトは壊れにくい方法で保存し、バックアップと復旧用のスナップショットも残します。')]
    ],
    limits: [
      t('The audio output is still silent. Please don’t use it for a show.', '音声の出力は、まだ無音です。本番では使わないでください。')
    ],
    posts: ['the-technology-behind-a-performance-interests-me-too'],
    schema: { '@type': 'SoftwareSourceCode', programmingLanguage: 'Rust', creativeWorkStatus: 'In development' }
  },

  'thumbnail-studio': {
    title: t('DevFoundy Thumbnail Studio: cover art in the browser — DevFoundy', 'DevFoundy Thumbnail Studio：ブラウザーで作るカバー画像 — DevFoundy'),
    description: t('A design tool for making consistent thumbnails and cover art in the browser, without a paid AI service. In development, with no public version yet.', '統一感のあるサムネイルやカバー画像をブラウザーで作るデザインツール。有料のAIサービスは使いません。開発中で、公開版はまだありません。'),
    lead: t('A small design tool for images that should look like they belong together, with reusable templates, text that fits itself, and variations to pick from.', '統一感を持たせたい画像のための、小さなデザインツールです。繰り返し使えるテンプレート、枠に合わせて収まる文字、選べるバリエーションを備えています。'),
    noLink: t('There is no public version or repository to open yet, so this page has no button.', '公開版やリポジトリはまだないため、このページにはボタンがありません。'),
    facts: [
      ['How it works', t('It runs in the browser and doesn’t need a paid AI service.', 'ブラウザー上で動き、有料のAIサービスは必要ありません。')]
    ],
    schema: { '@type': 'SoftwareApplication', applicationCategory: 'DesignApplication', operatingSystem: 'Web browser', creativeWorkStatus: 'In development' }
  },

  foundyportable: {
    title: t('FoundyPortable: an early experiment — DevFoundy', 'FoundyPortable：始めたばかりの実験 — DevFoundy'),
    description: t('An early experiment in a developer workspace you can carry with you. So far it is a repository and a question.', '持ち運べる開発環境についての、始めたばかりの実験です。今あるのは、リポジトリと問いだけです。'),
    lead: t('Could a whole developer workspace travel with you? That is the question. So far there is a new repository and almost nothing in it.', '開発環境をまるごと持ち歩けるでしょうか。それがこのプロジェクトの問いです。今あるのは新しいリポジトリだけで、中身はほとんどありません。'),
    schema: { '@type': 'SoftwareSourceCode', creativeWorkStatus: 'In development' }
  },

  'human-ai-attraction': {
    title: t('Human–AI Romantic Attraction: a research project — DevFoundy', 'AIに抱く恋愛感情：研究プロジェクト — DevFoundy'),
    description: t('An ongoing study of how loneliness, anthropomorphism and perceived empathy relate to attachment and attraction to conversational AI. No findings yet.', '孤独、擬人化、感じ取る共感が、対話型AIへの愛着や恋愛的な魅力とどう関わるのかを調べる、進行中の研究です。結果はまだありません。'),
    lead: t('Why do some people grow attached to an AI, or attracted to one? I am reading what has been published and working out how to ask the question properly.', 'なぜAIに愛着を抱いたり、惹かれたりする人がいるのでしょうか。これまでの研究を読みながら、この問いをどう立てればよいかを考えています。'),
    noLink: t('The papers are not finished, so there is nothing to download yet. The journal entries below follow the work.', '論文はまだ完成していないため、ダウンロードできるものはありません。経過は、下のジャーナルの記事で紹介しています。'),
    pointsTitle: t('The two papers', '二つの論文'),
    points: [
      [t('Paper I, in progress', '第1論文（執筆中）'), t('A review of existing research that develops five hypotheses about loneliness, anthropomorphism and perceived empathy.', '先行研究を整理し、孤独、擬人化、感じ取る共感についての5つの仮説を立てます。')],
      [t('Paper II, planned', '第2論文（計画中）'), t('A quantitative survey to examine those relationships.', 'これらの関係を検証する、量的なアンケート調査です。')]
    ],
    facts: [
      [t('What it assumes', '前提としていること'), t('Attachment and attraction are treated as different things. The project does not assume that loneliness causes romantic feelings towards AI.', '愛着と恋愛的な魅力は、別のものとして扱います。孤独がAIへの恋愛感情の原因だとは決めつけていません。')],
      [t('Findings', '結果'), t('None to report yet.', '報告できるものはまだありません。')]
    ],
    posts: ['why-im-researching-romantic-attraction-to-ai', 'inside-paper-one-ai-attachment-and-attraction', 'planning-paper-two-from-hypotheses-to-data'],
    schema: { '@type': 'ResearchProject' }
  }
};

/* This website's own releases, from CHANGELOG.md. */
export const SITE_RELEASES = [
  { version: '2.2', date: '2026-12-22', title: t('Four more music tracks', '楽曲を4つ追加'), notes: [
    t('Who Am I, Broken Frequency, Grey Mirrors and Relic of Time, each with its own cover art.', 'Who Am I、Broken Frequency、Grey Mirrors、Relic of Timeを、それぞれのカバーアートとともに追加しました。')
  ] },
  { version: '2.1', date: '2026-12-22', title: t('DevFoundy Music and a site-wide player', 'DevFoundy Musicと、サイト全体で使えるプレーヤー'), notes: [
    t('A music page with three tracks, made with AI-assisted music production.', 'AIを活用して制作した3曲を収めた、音楽ページを追加しました。'),
    t('A player with a queue, shuffle, repeat and a visualiser that keeps its place between pages.', '再生リスト、シャッフル、リピート、ビジュアライザーを備え、ページを移動しても再生位置を保つプレーヤー。')
  ] },
  { version: '2.0', date: '2026-12', title: t('Product directory, Academy feature and a refined homepage', 'プロダクト一覧、Academyの紹介、ホームページの改良'), notes: [] }
];

/* First steps into the Academy, from the homepage. */
export const COURSES = [
  { id: 'python-for-beginners', name: t('Python for Beginners', 'はじめてのPython'), kind: t('Programming', 'プログラミング'), text: t('Write real programs from your first line of code', '最初の1行から、実際に動くプログラムを書きます') },
  { id: 'html-css-foundations', name: t('HTML and CSS Foundations', 'HTMLとCSSの基礎'), kind: t('Web design', 'ウェブデザイン'), text: t('Build accessible, responsive web pages from first principles', '使いやすくレスポンシブなウェブページを、基礎から作ります') },
  { id: 'intro-to-ai', name: t('Introduction to Artificial Intelligence', 'AI入門'), kind: t('Artificial intelligence', '人工知能'), text: t('How AI systems learn, where they fail, and how to judge them', 'AIがどう学び、どこで失敗し、どう見極めればよいかを学びます') }
];

/* From src/data/pathways.js in the Academy's repository. */
export const PATHWAYS = [
  { id: 'first-app', name: t('Build Your First App', 'はじめてのアプリを作る'), text: t('The shortest path from zero to a working, published web app.', 'ゼロから、実際に公開して動くウェブアプリまでの最短の道筋です。') },
  { id: 'software-developer', name: t('Become a Software Developer', 'ソフトウェア開発者になる'), text: t('Programming foundations through to shipping tested, version-controlled software.', 'プログラミングの基礎から、テストとバージョン管理を備えたソフトウェアの公開まで。') },
  { id: 'understand-ai', name: t('Understand Artificial Intelligence', '人工知能を理解する'), text: t('What AI is, how language models work, and how to use them critically.', 'AIとは何か、言語モデルはどう動くのか、どう批判的に使えばよいのか。') },
  { id: 'cs-foundations', name: t('Foundations of Computer Science', 'コンピューターサイエンスの基礎'), text: t('The durable ideas that make you a stronger engineer in any language.', 'どの言語でも役に立つ、変わらない考え方を身につけます。') }
];

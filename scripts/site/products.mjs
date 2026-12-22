/*
 * The one list of everything DevFoundy makes. The catalogue, product pages,
 * homepage, footer, changelog, search index and structured data all read it.
 *
 * Honesty rules
 * - `version` only when the product's own changelog, repository or interface states it.
 * - `status` describes what a visitor can do today:
 *     live      a finished, usable release is online
 *     beta      online, and the product calls itself a beta or preview
 *     demo      online, but the full product needs something the visitor must supply
 *     building  in development, nothing finished to open yet
 *     research  a study, not software
 * - `warn` keeps the "before you continue" dialog on the outgoing link.
 * - No user counts, ratings or quotes.
 *
 * Longer copy, highlights and release notes live in product-details.mjs.
 */
export const CATEGORIES = [
  { id: 'learning', name: 'Learning' },
  { id: 'music', name: 'Music & stage' },
  { id: 'productivity', name: 'Productivity' },
  { id: 'fitness', name: 'Fitness' },
  { id: 'games', name: 'Games & worlds' },
  { id: 'ai', name: 'AI' }
];

export const STATUS = {
  live: { name: 'Live', about: 'Ready to use today.' },
  beta: { name: 'Beta', about: 'Usable, and still changing.' },
  demo: { name: 'Demo', about: 'Try part of it online. The full version needs your own setup.' },
  building: { name: 'In development', about: 'Not ready to open yet.' },
  research: { name: 'Research', about: 'A study in progress, not software.' }
};

const gh = name => `https://github.com/IntouchKtakizawa/${name}`;

/* `anchor` is the id the old projects page used; links to projects.html#anchor keep working. */
export const PRODUCTS = [
  {
    slug: 'stagewrite', anchor: 'stagewrite-ai', name: 'StageWrite Studio', short: 'StageWrite',
    kind: 'Songwriting studio', category: 'music', core: true, flagship: true, status: 'live', version: '2.0',
    tagline: 'Turn a musical idea into chord progressions and arrangements.',
    links: { live: 'https://stagewrite.is-local.org/', liveLabel: 'Open app', source: gh('stagewrite-ai') },
    licence: 'MIT', stack: ['React', 'TypeScript', 'Web Audio'], print: 'stagewrite-score-poster.svg', tint: 'lavender'
  },
  {
    slug: 'academy', anchor: 'devfoundy-academy', name: 'DevFoundy Academy', short: 'Academy',
    kind: 'Free courses', category: 'learning', core: true, status: 'live',
    tagline: 'Free, practical courses in AI, software development, computer science and creative technology.',
    links: { live: 'https://devfoundyacadamy.is-cool.dev/', liveLabel: 'Start learning', source: 'https://github.com/DevFoundy/academy' },
    stack: ['JavaScript', 'In-browser code labs'], print: 'first-website-launch.svg', tint: 'indigo'
  },
  {
    slug: 'foundycanvas', anchor: 'foundycanvas', name: 'FoundyCanvas', short: 'Canvas',
    kind: 'Visual workspace', category: 'productivity', core: true, status: 'live', version: '0.1',
    tagline: 'A free, open-source visual workspace for ideas, mind maps and project plans.',
    links: { live: 'https://foundycanvas.is-a-fullstack.dev/app/', liveLabel: 'Open app', site: 'https://foundycanvas.is-a-fullstack.dev/', source: gh('Foundy-Canvas') },
    licence: 'MIT', stack: ['React', 'TypeScript', 'React Flow', 'IndexedDB', 'PWA'], print: 'canvas-mind-map.svg', tint: 'ink'
  },
  {
    slug: 'foundychess', anchor: 'foundychess', name: 'FoundyChess', short: 'Chess',
    kind: 'Chess analysis', category: 'games', core: true, status: 'live', version: '0.1',
    tagline: 'Study your games, practise tactics, and get deeper chess analysis.',
    links: { live: 'https://foundychess.is-local.org/', liveLabel: 'Open app', source: gh('FoundyChess') },
    licence: 'GPL-3.0', stack: ['TypeScript', 'Stockfish'], print: 'chess-knight-board.svg', tint: 'cream'
  },
  {
    slug: 'foundy-flashcards', anchor: 'foundyflashcards', name: 'Foundy Flashcards', short: 'Flashcards',
    kind: 'Study tool', category: 'learning', core: true, status: 'live', version: '1.1',
    tagline: 'Learn smarter with flashcards, active recall, and spaced repetition.',
    links: { live: 'https://foundyflashcards.is-local.org/', liveLabel: 'Open app', source: gh('Foundy-Flashcards') },
    licence: 'MIT', stack: ['TypeScript', 'Spaced repetition', 'PWA'], print: 'flashcard-stack.svg', tint: 'wash'
  },
  {
    slug: 'sleeve', anchor: 'sleeve', name: 'Sleeve', short: 'Sleeve',
    kind: 'Music journal', category: 'music', core: true, status: 'live',
    tagline: 'Discover music, rate songs and albums, and keep a listening journal.',
    links: { live: 'https://sleeve.is-local.org/', liveLabel: 'Open app', source: gh('Sleeve') },
    stack: ['React', 'TypeScript', 'Vite', 'Local storage'], print: 'sleeve.svg', tint: 'pink'
  },
  {
    slug: 'kineticform', anchor: 'kineticform', name: 'KineticForm', short: 'KineticForm',
    kind: 'Workout planner', category: 'fitness', core: true, status: 'live', version: '1.3',
    tagline: 'Plan your workouts, log each set, and follow your progress.',
    links: { live: 'https://kineticform.is-cool.dev/', liveLabel: 'Open app', source: gh('KineticForm') },
    licence: 'MIT', stack: ['React Native', 'Expo', 'TypeScript'], print: 'kinetic.svg', tint: 'lime'
  },
  {
    slug: 'foundyfit', anchor: 'foundyfit', name: 'FoundyFit', short: 'FoundyFit',
    kind: 'Activity tracker', category: 'fitness', core: true, status: 'beta', version: '1.1',
    tagline: 'A playful, privacy-first fitness and activity companion.',
    links: { live: 'https://intouchktakizawa.github.io/FoundyFit/', liveLabel: 'Open beta', source: gh('FoundyFit'), warn: 'FoundyFit' },
    stack: ['TypeScript', 'PWA'], print: 'fit-stopwatch-tracker.svg', tint: 'orange'
  },
  {
    slug: 'foundyledger', anchor: 'foundyflow', name: 'FoundyLedger', short: 'Ledger',
    kind: 'Personal finance', category: 'productivity', status: 'live', version: '0.1',
    tagline: 'Understand spending and reconcile your personal finances.',
    links: { live: 'https://foundflow.is-a-fullstack.dev/', liveLabel: 'Open app', source: gh('FoundyFlow') },
    licence: 'MIT', stack: ['TypeScript', 'PWA', 'Firebase'], print: 'flow-ledger-coins.svg', tint: 'lime'
  },
  {
    slug: 'timemachine', anchor: 'timemachine', name: 'Project Timemachine', short: 'Timemachine',
    kind: '3D exploration game', category: 'games', status: 'live', version: '1.0',
    tagline: 'Walk through nine moments in Earth’s history and one imagined future.',
    links: { live: 'https://intouchktakizawa.github.io/Timemachine-simulator/', liveLabel: 'Play in browser', source: gh('Timemachine-simulator') },
    stack: ['TypeScript', 'Three.js', 'WebGL'], tint: 'ink'
  },
  {
    slug: 'little-world', anchor: 'little-world-ai-town', name: 'Little World', short: 'Little World',
    kind: 'World simulation', category: 'games', status: 'live',
    tagline: 'Explore a town, build a city, and shape an Earth strategy sandbox.',
    links: { live: 'https://intouchktakizawa.github.io/little-world-ai-town/', liveLabel: 'Play in browser', source: gh('little-world-ai-town') },
    stack: ['JavaScript', 'Canvas', 'Local storage'], print: 'little-world-town.svg', tint: 'lime'
  },
  {
    slug: 'midpoint', anchor: 'midpoint', name: 'Midpoint', short: 'Midpoint',
    kind: 'Meeting planner', category: 'productivity', status: 'beta',
    /* 22 Dec 2026: /api/meetup answered 500 in two runs. Set back to live once it is reliable. */
    caveat: 'Finding a midpoint depends on a small server that can be slow to wake and sometimes fails.',
    tagline: 'Find a meeting place that makes the journey fairer for everyone.',
    links: { live: 'https://intouchktakizawa.github.io/Midpoint/', liveLabel: 'Open app', source: gh('Midpoint') },
    stack: ['React', 'Expo', 'Node.js', 'OpenStreetMap'], print: 'midpoint-meeting-map.svg', tint: 'cream'
  },
  {
    slug: 'debateai', anchor: 'debateai', name: 'DebateAI', short: 'DebateAI',
    kind: 'Debate preparation', category: 'ai', status: 'demo', version: '0.1',
    tagline: 'Prepare debate strategies and speeches that fit your speaking time.',
    links: { live: 'https://intouchktakizawa.github.io/DebateAI/', liveLabel: 'Open demo', source: gh('DebateAI') },
    licence: 'MIT', stack: ['Next.js', 'React', 'TypeScript'], tint: 'ink'
  },
  {
    slug: 'jarvis', anchor: 'jarvis-local-assistant', name: 'JARVIS', short: 'JARVIS',
    kind: 'Personal assistant', category: 'ai', status: 'demo', version: '0.5',
    tagline: 'A personal assistant with chat, voice, notes, memory, and interactive tools.',
    links: { live: 'https://intouchktakizawa.github.io/jarvis-local-assistant/', liveLabel: 'Open interface', source: gh('jarvis-local-assistant'), warn: 'JARVIS' },
    stack: ['Node.js', 'JavaScript', 'Local storage'], tint: 'ink'
  },
  {
    slug: 'kineticpeak', anchor: 'kineticpeak', name: 'KineticPeak', short: 'KineticPeak',
    kind: 'Weightlifting tracker', category: 'fitness', status: 'beta',
    tagline: 'A gamified weightlifting tracker built around each training session.',
    links: { live: 'https://intouchktakizawa.github.io/KineticPeak/', liveLabel: 'Open web preview', source: gh('KineticPeak') },
    stack: ['React Native', 'Expo', 'Express'], print: 'kineticpeak-summit-barbell.svg', tint: 'orange'
  },
  {
    slug: 'first-website', anchor: 'devfoundry-first-website', name: 'Build & Deploy Your First Website', short: 'First Website',
    kind: 'Beginner workbook', category: 'learning', status: 'live',
    tagline: 'A free beginner course that takes a first website from starter files to deployment.',
    links: { live: 'https://github.com/DevFoundy/devfoundry-first-website/blob/main/course/DevFoundry-Build-and-Deploy-Your-First-Website.pdf', liveLabel: 'Read free course', source: 'https://github.com/DevFoundy/devfoundry-first-website' },
    stack: ['HTML', 'CSS', 'JavaScript', 'Git'], print: 'first-website-launch.svg', tint: 'indigo'
  },
  {
    slug: 'frontlines', anchor: 'frontline', name: 'Frontlines', short: 'Frontlines',
    kind: 'Strategy game', category: 'games', status: 'building',
    tagline: 'A real-time strategy game project with tactical battles.',
    links: {}, stack: ['TypeScript'], print: 'frontlines-tactical-map.svg', tint: 'cream'
  },
  {
    slug: 'stagecue-iem', anchor: 'stagecue-iem', name: 'StageCue IEM', short: 'StageCue',
    kind: 'Stage technology', category: 'music', status: 'building',
    tagline: 'A stage-technology experiment built around live production workflows.',
    links: { source: gh('StageCue_IEM'), warn: 'StageCue IEM' }, stack: ['Rust', 'Tauri', 'React'], print: 'stagecue-iem-pack.svg', tint: 'pink'
  },
  {
    slug: 'thumbnail-studio', anchor: 'devfoundy-thumbnail-studio', name: 'DevFoundy Thumbnail Studio', short: 'Thumbnail Studio',
    kind: 'Design tool', category: 'productivity', status: 'building',
    tagline: 'Create consistent thumbnails and cover art directly in your browser.',
    links: {}, stack: ['TypeScript', 'Browser graphics'], print: 'thumbnail-layered-frames.svg', tint: 'lavender'
  },
  {
    slug: 'foundyportable', anchor: 'foundyportable', name: 'FoundyPortable', short: 'FoundyPortable',
    kind: 'Early experiment', category: 'productivity', status: 'building',
    tagline: 'An early-stage project exploring a portable developer workspace.',
    links: { source: gh('FoundyPortable') }, stack: [], print: 'portable-ssd-laptop.svg', tint: 'wash'
  },
  {
    slug: 'human-ai-attraction', anchor: 'human-ai-attraction', name: 'Human–AI Romantic Attraction', short: 'Human–AI study',
    kind: 'Psychology research', category: 'ai', status: 'research',
    tagline: 'How loneliness, anthropomorphism and perceived empathy relate to attachment to conversational AI.',
    links: {}, stack: ['Literature review', 'Planned survey'], print: 'human-ai-attraction-study.svg', tint: 'pink'
  }
];

/* Ideas only. They have no page, no link and no date. */
export const CONCEPTS = [
  { name: 'SiteDoctor', text: 'A website review and repair tool concept to support my website-fixing service.' },
  { name: 'Client Portal', text: 'A client workspace concept for keeping project updates, feedback, and files in one place.' },
  { name: 'CuePilot', text: 'A concept for solving the live-performance and cueing problems I’ve experienced firsthand.' },
  { name: 'RepoLens', text: 'An AI-assisted repository exploration concept that brings together my interests in AI and software engineering.' },
  { name: 'DevFoundy Marketplace', text: 'A marketplace concept for sharing and selling digital resources through DevFoundy.' }
];

/*
 * Releases with a date that can be checked in the product's changelog or
 * commit history. Newest first is worked out by the build.
 */
export const RELEASES = [
  { slug: 'timemachine', version: '1.0.0', date: '2026-12-22', title: 'First release, with every era open' },
  { slug: 'jarvis', version: '0.5.0', date: '2026-12-17', title: 'Everyday overhaul: faster voice and turn detection' },
  { slug: 'foundyfit', version: '1.1.0', date: '2026-12-06', title: 'Japanese, Thai, calendar reminders and Apple Health import' },
  { slug: 'foundyfit', version: '1.0.0', date: '2026-12-06', title: 'First public release' },
  { slug: 'foundy-flashcards', version: '1.1.0', date: '2026-11-24', title: 'Simpler to use, on every screen size' },
  { slug: 'foundy-flashcards', version: '1.0.0', date: '2026-11-24', title: 'First public release' },
  { slug: 'stagewrite', version: '2.0.0', date: '2026-11-21', title: 'Rebuilt from the ground up, phone first' }
];

export const bySlug = Object.fromEntries(PRODUCTS.map(p => [p.slug, p]));
export const core = PRODUCTS.filter(p => p.core);

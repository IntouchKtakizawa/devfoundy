// DevFoundy — the playable hero computer and the StageWrite chord demo. No dependencies.
// Both parts are optional extras: without this file the page keeps its illustration and an empty slot.
(() => {
  const root = document.documentElement;
  const siteRoot = new URL('../', document.currentScript.src);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Copy ---------- */
  const copy = {
    en: {
      press: 'Press the screen',
      pressLabel: 'Press the screen to open a tiny desktop',
      desktop: 'Tiny desktop',
      close: 'Close',
      back: 'Back',
      appChord: 'Play a chord',
      appPuzzle: 'Code puzzle',
      appSurprise: 'Surprise me',
      surpriseNote: 'Surprise me opens a random project or journal post.',
      chordHelp: 'Pick a chord. The keys show the notes you hear.',
      chordPads: 'Chords',
      stagewrite: 'Open StageWrite Studio',
      puzzleHelp: 'This should print the last note, G. It prints undefined instead. Which line has the bug?',
      puzzleLines: 'Lines of code',
      line: 'Line',
      puzzle1: 'Line 1 is fine. It makes a list of three notes. Try another line.',
      puzzle2: 'Yes, line 2. Counting starts at 0, so the last of three notes is at position 2, not 3. The fix is notes[notes.length - 1].',
      puzzle3: 'Line 3 only prints what it is given. Where does last get its value?',
      labs: 'Try more in the Academy labs',
      noSound: 'Sound is not available in this browser.',
      demoTitle: 'Pick a mood. Hear four chords.',
      moods: 'Mood',
      hopeful: 'Hopeful', reflective: 'Reflective', dreamy: 'Dreamy', tense: 'Tense',
      keyC: 'Key of C major', keyDm: 'Key of D minor', keyEm: 'Key of E minor',
      progression: 'Chord progression',
      play: 'Play', stop: 'Stop',
      playing: 'Playing', finished: 'Finished. Try another mood.', stopped: 'Stopped.'
    },
    ja: {
      press: '画面を押してみる',
      pressLabel: '画面を押してみる：小さなデスクトップを開きます',
      desktop: '小さなデスクトップ',
      close: '閉じる',
      back: '戻る',
      appChord: '和音を鳴らす',
      appPuzzle: 'コードパズル',
      appSurprise: 'おまかせ',
      surpriseNote: '「おまかせ」を押すと、プロジェクトかジャーナルの記事がランダムに開きます。',
      chordHelp: '和音（コード）を選んでください。鳴っている音が鍵盤に表示されます。',
      chordPads: '和音（コード）',
      stagewrite: 'StageWrite Studioを開く',
      puzzleHelp: '最後の音「G」を表示するはずが、undefinedと表示されます。バグがあるのは何行目でしょう？',
      puzzleLines: 'コードの行',
      line: '行',
      puzzle1: '1行目は問題ありません。3つの音のリストを作っています。ほかの行を見てみましょう。',
      puzzle2: '正解は2行目です。番号は0から始まるので、3つ目の音の位置は3ではなく2です。notes[notes.length - 1] と書けば直ります。',
      puzzle3: '3行目は受け取った値を表示しているだけです。lastの値はどこで決まるでしょう？',
      labs: 'アカデミーのラボでもっと挑戦する',
      noSound: 'このブラウザでは音を再生できません。',
      demoTitle: '気分を選んで、4つの和音を聴く。',
      moods: '気分',
      hopeful: '希望', reflective: '物思い', dreamy: '夢見心地', tense: '緊張感',
      keyC: 'ハ長調（Cメジャー）', keyDm: 'ニ短調（Dマイナー）', keyEm: 'ホ短調（Eマイナー）',
      progression: 'コード進行',
      play: '再生', stop: '停止',
      playing: '再生中', finished: '再生が終わりました。ほかの気分も試してみてください。', stopped: '停止しました。'
    }
  };
  const t = key => copy[root.dataset.language === 'ja' ? 'ja' : 'en'][key];

  // Each binding rewrites one piece of text in place, so a language change never resets a running demo.
  const bindings = [];
  const bind = update => { bindings.push(update); update(); };
  const text = (element, key) => bind(() => { element.textContent = t(key); });
  const label = (element, key) => bind(() => element.setAttribute('aria-label', t(key)));
  new MutationObserver(() => bindings.forEach(update => update()))
    .observe(root, { attributes: true, attributeFilter: ['data-language'] });

  let ids = 0;
  const uid = name => `play-${name}-${++ids}`;
  const el = (tag, className, parent) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (tag === 'button') node.type = 'button';
    parent?.append(node);
    return node;
  };
  const externalLink = (parent, key, href) => {
    const link = el('a', 'play-link', parent);
    link.href = href; link.target = '_blank'; link.rel = 'noopener noreferrer';
    text(el('span', '', link), key);
    const arrow = el('span', '', link);
    arrow.textContent = ' ↗'; arrow.setAttribute('aria-hidden', 'true');
    return link;
  };
  const STAGEWRITE = 'https://stagewrite.is-local.org/';
  const LABS = 'https://devfoundyacadamy.is-cool.dev/#/labs';

  /* ---------- Music ---------- */
  // midi: bass note first, then a close voicing. notes: chord tones spelled from the root.
  const chord = (name, notes, midi, roman) => ({ name, notes, midi, roman });
  const moods = {
    hopeful: { key: 'keyC', chords: [
      chord('C', 'C E G', [48, 60, 64, 67], 'I'),
      chord('G', 'G B D', [43, 59, 62, 67], 'V'),
      chord('Am', 'A C E', [45, 60, 64, 69], 'vi'),
      chord('F', 'F A C', [41, 60, 65, 69], 'IV')
    ] },
    reflective: { key: 'keyDm', chords: [
      chord('Dm', 'D F A', [50, 62, 65, 69], 'i'),
      chord('B♭', 'B♭ D F', [46, 62, 65, 70], 'VI'),
      chord('F', 'F A C', [41, 60, 65, 69], 'III'),
      chord('C', 'C E G', [48, 60, 64, 67], 'VII')
    ] },
    dreamy: { key: 'keyC', chords: [
      chord('Cmaj7', 'C E G B', [48, 59, 64, 67], 'Imaj7'),
      chord('Em7', 'E G B D', [40, 59, 62, 67], 'iii7'),
      chord('Fmaj7', 'F A C E', [41, 60, 64, 69], 'IVmaj7'),
      chord('G7', 'G B D F', [43, 59, 62, 65], 'V7')
    ] },
    tense: { key: 'keyEm', chords: [
      chord('Em', 'E G B', [40, 59, 64, 67], 'i'),
      chord('C', 'C E G', [48, 60, 64, 67], 'VI'),
      chord('Am', 'A C E', [45, 60, 64, 69], 'iv'),
      chord('B7', 'B D♯ F♯ A', [47, 57, 63, 66], 'V7')
    ] }
  };
  // The hero pads stay inside one octave so every note is visible on the small keyboard.
  const pads = [
    chord('C', 'C E G', [60, 64, 67]),
    chord('F', 'F A C', [60, 65, 69]),
    chord('G', 'G B D', [62, 67, 71]),
    chord('Am', 'A C E', [60, 64, 69])
  ];

  // One shared player: starting anything stops whatever was sounding before it.
  const audio = (() => {
    const LEVEL = 0.16;
    let context, current;

    function stop() {
      if (!current) return;
      const { bus, voices, timer, onEnd } = current;
      current = null;
      clearInterval(timer);
      const now = context.currentTime;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setTargetAtTime(0, now, 0.03);
      voices.forEach(voice => { try { voice.stop(now + 0.25); } catch {} });
      setTimeout(() => bus.disconnect(), 400);
      onEnd(false);
    }

    function voice(bus, midi, start, length, level, voices) {
      const frequency = 440 * 2 ** ((midi - 69) / 12);
      const envelope = context.createGain();
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(level, start + 0.025);
      envelope.gain.exponentialRampToValueAtTime(level * 0.35, start + length * 0.7);
      envelope.gain.linearRampToValueAtTime(0, start + length);
      envelope.connect(bus);
      [['triangle', 1, 1], ['sine', 2, 0.18]].forEach(([type, multiple, amount]) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = type;
        oscillator.frequency.value = frequency * multiple;
        gain.gain.value = amount;
        oscillator.connect(gain).connect(envelope);
        oscillator.start(start);
        oscillator.stop(start + length + 0.05);
        voices.push(oscillator);
      });
    }

    // Call from a click only. onStep(index) follows the audio clock; onEnd(finished) runs exactly once.
    // Returns false when the browser has no usable Web Audio.
    function play(chords, seconds, onStep, onEnd) {
      stop();
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return false;
      try { context = context || new Context(); } catch { return false; }
      if (context.state !== 'running') context.resume().catch(() => {});
      const bus = context.createGain();
      bus.gain.value = LEVEL;
      bus.connect(context.destination);
      const voices = [];
      const begin = context.currentTime + 0.08;
      chords.forEach(({ midi }, index) => midi.forEach((note, order) =>
        voice(bus, note, begin + index * seconds + order * 0.018, seconds * 1.08, order ? 0.8 : 1, voices)));
      let step = -1;
      const run = { bus, voices, onEnd };
      run.timer = setInterval(() => {
        const position = Math.floor((context.currentTime - begin) / seconds);
        if (position >= chords.length) {
          clearInterval(run.timer);
          current = null;
          setTimeout(() => bus.disconnect(), 600);
          onEnd(true);
        } else if (position > step) onStep(step = position);
      }, 40);
      current = run;
      return true;
    }
    return { play, stop };
  })();
  addEventListener('pagehide', audio.stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) audio.stop(); });

  /* ---------- StageWrite: choose a mood, hear a progression ---------- */
  function chordDemo(host) {
    const demo = el('div', 'play-demo', host);
    const title = el('h3', 'play-demo-title', demo);
    text(title, 'demoTitle');

    const choices = el('div', 'play-moods', demo);
    choices.setAttribute('role', 'radiogroup');
    label(choices, 'moods');
    const group = uid('mood');
    let mood = 'hopeful', playing = false, step = -1, status = '';

    Object.keys(moods).forEach(name => {
      const choice = el('label', 'play-mood', choices);
      const input = el('input', '', choice);
      input.type = 'radio'; input.name = group; input.value = name; input.checked = name === mood;
      input.autocomplete = 'off';
      text(el('span', '', choice), name);
      input.addEventListener('change', () => {
        audio.stop();
        mood = name; status = '';
        render();
      });
    });

    const key = el('p', 'play-key', demo);
    const list = el('ol', 'play-chords', demo);
    label(list, 'progression');
    const cards = [0, 1, 2, 3].map(() => {
      const card = el('li', 'play-chord', list);
      return { card, roman: el('span', 'play-roman', card), name: el('strong', '', card), notes: el('span', 'play-notes', card) };
    });

    const actions = el('div', 'play-actions', demo);
    const toggle = el('button', 'play-toggle', actions);
    const icon = el('span', 'play-toggle-icon', toggle);
    icon.setAttribute('aria-hidden', 'true');
    const toggleText = el('span', '', toggle);
    externalLink(actions, 'stagewrite', STAGEWRITE);
    const live = el('p', 'play-status', demo);
    live.setAttribute('role', 'status');

    function render() {
      const { chords } = moods[mood];
      key.textContent = t(moods[mood].key);
      cards.forEach(({ card, roman, name, notes }, index) => {
        roman.textContent = chords[index].roman;
        name.textContent = chords[index].name;
        notes.textContent = chords[index].notes;
        card.classList.toggle('is-current', index === step);
        if (index === step) card.setAttribute('aria-current', 'step');
        else card.removeAttribute('aria-current');
      });
      toggle.classList.toggle('is-playing', playing);
      toggleText.textContent = t(playing ? 'stop' : 'play');
      const message = !status ? '' : status === 'playing'
        ? `${t('playing')}: ${chords.map(item => item.name).join(' – ')}` : t(status);
      if (live.textContent !== message) live.textContent = message;
    }

    toggle.addEventListener('click', () => {
      if (playing) { audio.stop(); return; }
      const started = audio.play(moods[mood].chords, 1.5,
        index => { step = index; render(); },
        finished => { playing = false; step = -1; status = finished ? 'finished' : 'stopped'; render(); });
      playing = started;
      status = started ? 'playing' : 'noSound';
      render();
    });
    bind(render);
  }

  /* ---------- Hero: a tiny desktop behind the smiling screen ---------- */
  const posts = [
    'a-demo-tells-me-more-than-a-feature-list', 'undo-makes-me-more-willing-to-experiment',
    'things-i-have-strong-opinions-about-for-no-reason', 'random-colours-probably-too-random',
    'three-hours-one-song-practice-makes-perfect', 'why-i-build-things-nobody-asked-for',
    'chess-video-games-and-the-art-of-thinking-ahead', 'a-game-idea-without-much-of-a-game'
  ].map(name => `blog/${name}.html`);
  const projects = ['stagewrite-ai', 'foundyflashcards', 'foundychess', 'foundycanvas', 'sleeve', 'frontline']
    .map(id => `projects.html#${id}`);
  const surprises = [...posts, ...projects];

  // The same glass, scanlines and pixel face as assets/prints/desktop.svg, redrawn so the face can move.
  const GLASS = 'M39 36Q111 30 204 37q12 1 13 12 5 52 0 103-1 13-12 14-80 6-163-1-10-1-12-12-6-58-1-104 1-10 10-13Z';
  const faceSvg = `<svg class="play-face" viewBox="0 0 680 490" aria-hidden="true" focusable="false">
    <defs><pattern id="play-scan" width="6" height="5" patternUnits="userSpaceOnUse"><path d="M0 4h6" stroke="#111531" stroke-width=".9"/></pattern></defs>
    <g transform="matrix(1 .097 0 1 180 93)">
      <path d="${GLASS}" fill="#263cb3"/><path d="${GLASS}" fill="url(#play-scan)"/>
      <path d="m37 49 35-3m-35 10 19-2" stroke="#8995db" stroke-width="1.7" stroke-linecap="round"/>
      <g fill="#faf0c3">
        <g class="play-eyes"><path d="M77 62h15v20H77z"/><path class="play-eye-open" d="M154 62h15v20h-15z"/><path class="play-eye-wink" d="M148 70h26v7h-26z"/></g>
        <g class="play-mouth"><path class="play-smile" d="M80 102h10v10h13v7h46v-7h13v-10h10v13h-8v7h-11v7h-54v-7H88v-7h-8Z"/><path class="play-grin" d="M84 100h84v14h-9v9h-12v7h-42v-7H93v-9h-9z"/></g>
      </g>
    </g></svg>`;

  const icons = {
    chord: '<path d="M5 9h38v30H5z" fill="#faf0d0"/><path d="M14.5 9v30M24 9v30M33.5 9v30"/><path d="M11.5 9h6v17h-6zM30.5 9h6v17h-6z" fill="#252029"/><path d="M15.5 28h7v9.5h-7z" fill="#fb633e" stroke="none"/>',
    puzzle: '<path d="M5 8h38v32H5z" fill="#faf0d0"/><path d="M5 8h38v7H5z" fill="#b3a4ee"/><path d="m16 21-6 6.5 6 6.5M32 21l6 6.5-6 6.5" fill="none"/><path d="M21 23h6v9h-6z" fill="#fb633e"/><path d="M18 24.5h3m6 0h3M18 30.5h3m6 0h3" fill="none"/>',
    surprise: '<path d="m24 5 18 9v20l-18 9-18-9V14z" fill="#f898ac"/><path d="m6 14 18 9 18-9M24 23v20" fill="none"/><g fill="#252029" stroke="none"><ellipse cx="24" cy="14" rx="3.2" ry="1.9"/><ellipse cx="12" cy="24" rx="1.8" ry="2.6"/><ellipse cx="18" cy="35" rx="1.8" ry="2.6"/><ellipse cx="33" cy="30" rx="1.9" ry="2.7"/></g>'
  };

  function heroComputer(figure) {
    const image = figure.querySelector('img');
    if (!image) return;

    /* Closed: a button exactly over the glass. */
    const layer = el('div', 'play-layer');
    layer.innerHTML = faceSvg;
    const trigger = el('button', 'play-screen', layer);
    text(el('span', 'play-sticker', trigger), 'press');
    label(trigger, 'pressLabel');
    trigger.setAttribute('aria-expanded', 'false');

    /* Open: the desktop takes the poster's place, so it can grow on narrow screens. */
    const desk = el('div', 'play-desk');
    desk.id = uid('desk');
    desk.hidden = true;
    desk.setAttribute('role', 'group');
    trigger.setAttribute('aria-controls', desk.id);
    const screen = el('div', 'play-glass', desk);
    const bar = el('div', 'play-bar', screen);
    const back = el('button', 'play-bar-button', bar);
    const backArrow = el('span', '', back);
    backArrow.textContent = '←'; backArrow.setAttribute('aria-hidden', 'true');
    text(el('span', '', back), 'back');
    const title = el('p', 'play-bar-title', bar);
    title.id = uid('title');
    title.tabIndex = -1;
    desk.setAttribute('aria-labelledby', title.id);
    const close = el('button', 'play-bar-button', bar);
    text(el('span', '', close), 'close');
    const cross = el('span', '', close);
    cross.textContent = '×'; cross.setAttribute('aria-hidden', 'true');

    const views = {};
    let view = 'desktop';
    bind(() => { title.textContent = t(views[view]?.title || 'desktop'); });
    const addView = (name, titleKey) => {
      const panel = el('div', `play-view play-view-${name}`, screen);
      panel.hidden = true;
      return (views[name] = { panel, title: titleKey }).panel;
    };

    /* Desktop with three icons. */
    const home = addView('desktop', 'desktop');
    const shelf = el('div', 'play-icons', home);
    const icon = (tag, name, key) => {
      const item = el(tag, 'play-icon', shelf);
      item.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" stroke="#252029" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${icons[name]}</svg>`;
      text(el('span', '', item), key);
      return item;
    };
    const launchers = { chord: icon('button', 'chord', 'appChord'), puzzle: icon('button', 'puzzle', 'appPuzzle') };
    const surprise = icon('a', 'surprise', 'appSurprise');
    const pick = () => { surprise.href = new URL(surprises[Math.floor(Math.random() * surprises.length)], siteRoot).href; };
    pick();
    text(el('p', 'play-note', home), 'surpriseNote');

    buildChordPads(addView('chord', 'appChord'));
    buildPuzzle(addView('puzzle', 'appPuzzle'));

    function show(name) {
      audio.stop();
      view = name;
      Object.entries(views).forEach(([key, { panel }]) => { panel.hidden = key !== name; });
      back.hidden = name === 'desktop';
      title.textContent = t(views[name].title);
    }
    Object.entries(launchers).forEach(([name, button]) => button.addEventListener('click', () => {
      show(name);
      title.focus({ preventScroll: true });
    }));
    back.addEventListener('click', () => {
      const from = view;
      show('desktop');
      launchers[from]?.focus({ preventScroll: true });
    });

    let winkTimer;
    function setOpen(open) {
      figure.classList.toggle('play-open', open);
      layer.hidden = open;
      desk.hidden = !open;
      trigger.setAttribute('aria-expanded', String(open));
      show('desktop');
      clearTimeout(winkTimer);
      if (open) {
        rest();
        pick();
        launchers.chord.focus({ preventScroll: true });
      } else {
        trigger.focus({ preventScroll: true });
        if (reduced.matches) return;
        // A small thank-you from the computer when you come back.
        layer.classList.add('is-winking');
        winkTimer = setTimeout(() => layer.classList.remove('is-winking'), 1100);
      }
    }
    trigger.addEventListener('click', () => setOpen(true));
    close.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || desk.hidden || event.defaultPrevented) return;
      // Leave Escape to menus and dialogs elsewhere on the page.
      if (!desk.contains(document.activeElement) && document.activeElement !== document.body) return;
      setOpen(false);
    });

    /* The face opens its eyes and looks towards the pointer, or towards a tap. */
    const hero = figure.closest('.studio-lead') || figure;
    let restTimer;
    const look = event => {
      if (layer.hidden || reduced.matches) return;
      layer.classList.add('is-awake');
      const box = layer.getBoundingClientRect();
      const dx = (event.clientX - (box.left + box.width * 0.444)) / box.width;
      const dy = (event.clientY - (box.top + box.height * 0.4)) / box.height;
      const clamp = (value, limit) => Math.round(Math.max(-1, Math.min(1, value)) * limit);
      // Whole drawing units keep the movement pixel-like.
      layer.style.setProperty('--look-x', `${clamp(dx * 2, 9)}px`);
      layer.style.setProperty('--look-y', `${clamp(dy * 2, 6)}px`);
    };
    function rest() {
      clearTimeout(restTimer);
      layer.classList.remove('is-awake');
      layer.style.removeProperty('--look-x');
      layer.style.removeProperty('--look-y');
    }
    hero.addEventListener('pointermove', event => {
      if (event.pointerType === 'mouse') look(event);
    });
    hero.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') rest(); });
    hero.addEventListener('pointerdown', event => {
      if (event.pointerType === 'mouse') return;
      look(event);
      clearTimeout(restTimer);
      restTimer = setTimeout(rest, 1400);
    });

    // studio-2.js drifts the illustration with the pointer; keep the overlay registered with it.
    const follow = () => ['--tilt-x', '--tilt-y'].forEach(name => {
      const value = image.style.getPropertyValue(name);
      if (value) layer.style.setProperty(name, value);
      else layer.style.removeProperty(name);
    });
    new MutationObserver(follow).observe(image, { attributes: true, attributeFilter: ['style'] });

    image.after(layer, desk);
    figure.classList.add('play-ready');
  }

  function buildChordPads(panel) {
    text(el('p', 'play-help', panel), 'chordHelp');
    const naturals = [60, 62, 64, 65, 67, 69, 71];
    const sharps = [[61, 1], [63, 2], [66, 4], [68, 5], [70, 6]];
    const keyboard = el('div', 'play-keyboard', panel);
    keyboard.setAttribute('aria-hidden', 'true');
    keyboard.innerHTML = `<svg viewBox="-1 -1 212 62" preserveAspectRatio="none">${
      naturals.map((note, index) => `<rect data-note="${note}" x="${index * 30}" width="30" height="60"/>`).join('')}${
      sharps.map(([note, after]) => `<rect class="is-sharp" data-note="${note}" x="${after * 30 - 9}" width="18" height="36"/>`).join('')}</svg>`;
    const keys = [...keyboard.querySelectorAll('[data-note]')];
    const row = el('div', 'play-pads', panel);
    row.setAttribute('role', 'group');
    label(row, 'chordPads');
    const live = el('p', 'play-status', panel);
    live.setAttribute('role', 'status');
    let failed = false;
    const buttons = pads.map(item => {
      const button = el('button', 'play-pad', row);
      el('strong', '', button).textContent = item.name;
      el('span', '', button).textContent = item.notes;
      const light = on => {
        button.classList.toggle('is-current', on);
        keys.forEach(key => key.classList.toggle('is-lit', on && item.midi.includes(Number(key.dataset.note))));
      };
      button.addEventListener('click', () => {
        failed = !audio.play([item], 1.8, () => light(true), () => light(false));
        sayFailure();
      });
      return button;
    });
    const sayFailure = () => { live.textContent = failed ? t('noSound') : ''; };
    bind(sayFailure);
    externalLink(panel, 'stagewrite', STAGEWRITE);
    return buttons;
  }

  function buildPuzzle(panel) {
    const help = el('p', 'play-help', panel);
    text(help, 'puzzleHelp');
    const lines = ['const notes = ["C", "E", "G"];', 'const last = notes[notes.length];', 'console.log(last);'];
    const code = el('div', 'play-code', panel);
    code.setAttribute('role', 'group');
    label(code, 'puzzleLines');
    // Every possible reply is laid out invisibly, so answering never moves the lines under the pointer.
    const reply = el('div', 'play-reply', panel);
    [1, 2, 3].forEach(number => {
      const sizer = el('p', 'play-status', reply);
      sizer.setAttribute('aria-hidden', 'true');
      text(sizer, `puzzle${number}`);
    });
    const live = el('p', 'play-status', reply);
    live.setAttribute('role', 'status');
    let answer = 0;
    const say = () => { live.textContent = answer ? t(`puzzle${answer}`) : ''; };
    const buttons = lines.map((source, index) => {
      const button = el('button', 'play-line', code);
      const number = el('span', 'play-line-number', button);
      number.textContent = index + 1;
      number.setAttribute('aria-hidden', 'true');
      el('code', '', button).textContent = source;
      bind(() => button.setAttribute('aria-label', root.dataset.language === 'ja'
        ? `${index + 1}${t('line')}目: ${source}` : `${t('line')} ${index + 1}: ${source}`));
      button.addEventListener('click', () => {
        answer = index + 1;
        buttons.forEach((other, position) => {
          other.classList.toggle('is-right', other === button && position === 1);
          other.classList.toggle('is-wrong', other === button && position !== 1);
        });
        say();
      });
      return button;
    });
    bind(say);
    externalLink(panel, 'labs', LABS);
  }

  const figure = document.querySelector('.desktop-print');
  if (figure) heroComputer(figure);
  document.querySelectorAll('[data-chord-demo]').forEach(chordDemo);
})();

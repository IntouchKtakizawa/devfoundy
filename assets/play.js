/*
 * The StageWrite chord demo: pick a mood, hear four chords, or press one at a time.
 * Fills every [data-chord-demo]. Carries its own Japanese so it works on any page. No dependencies.
 */
(() => {
  const root = document.documentElement;

  const copy = {
    en: {
      title: 'Pick a mood. Hear four chords.',
      moods: 'Mood', hopeful: 'Hopeful', reflective: 'Reflective', dreamy: 'Dreamy', tense: 'Tense',
      keyC: 'Key of C major', keyDm: 'Key of D minor', keyEm: 'Key of E minor',
      progression: 'Chord progression', play: 'Play all four', stop: 'Stop',
      playing: 'Playing', finished: 'Finished. Try another mood.', stopped: 'Stopped.',
      noSound: 'Sound is not available in this browser.'
    },
    ja: {
      title: '気分を選んで、4つの和音を聴く。',
      moods: '気分', hopeful: '希望', reflective: '物思い', dreamy: '夢見心地', tense: '緊張感',
      keyC: 'ハ長調（Cメジャー）', keyDm: 'ニ短調（Dマイナー）', keyEm: 'ホ短調（Eマイナー）',
      progression: 'コード進行', play: '4つ続けて再生', stop: '停止',
      playing: '再生中', finished: '再生が終わりました。ほかの気分も試してみてください。', stopped: '停止しました。',
      noSound: 'このブラウザでは音を再生できません。'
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

  let groups = 0;
  const el = (tag, className, parent) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (tag === 'button') node.type = 'button';
    parent?.append(node);
    return node;
  };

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

  /* E2 to B4: every note the chords use. Decoration for the chords, but it can be played too. */
  const LOW = 40, HIGH = 71;
  function keyboard(parent) {
    const sharp = midi => [1, 3, 6, 8, 10].includes(midi % 12);
    const notes = Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i);
    const whites = notes.filter(n => !sharp(n));
    const box = el('div', 'play-keys', parent);
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = `<svg viewBox="0 0 ${whites.length * 30} 150" preserveAspectRatio="none">${
      whites.map((n, i) => `<rect data-note="${n}" x="${i * 30 + .75}" y="-6" width="28.5" height="155" rx="3"/>`).join('')}${
      notes.filter(sharp).map(n => `<rect class="is-sharp" data-note="${n}" x="${whites.indexOf(n - 1) * 30 + 21}" y="-6" width="18" height="98" rx="2"/>`).join('')}</svg>`;
    const keys = [...box.querySelectorAll('[data-note]')];
    return { box, light: midi => keys.forEach(key => key.classList.toggle('is-lit', midi.includes(Number(key.dataset.note)))) };
  }

  document.querySelectorAll('[data-chord-demo]').forEach(host => {
    let mood = 'hopeful', playing = false, step = 0, status = '';
    const demo = el('div', 'play-demo', host);
    const head = el('div', 'play-head', demo);
    text(el('h3', '', head), 'title');

    const choices = el('div', 'play-moods', head);
    choices.setAttribute('role', 'radiogroup');
    label(choices, 'moods');
    const group = `play-mood-${++groups}`;
    Object.keys(moods).forEach(name => {
      const choice = el('label', 'play-mood', choices);
      const input = el('input', '', choice);
      input.type = 'radio'; input.name = group; input.value = name; input.checked = name === mood;
      input.autocomplete = 'off';
      text(el('span', '', choice), name);
      input.addEventListener('change', () => {
        audio.stop();
        mood = name; status = ''; step = 0;
        render();
      });
    });

    const list = el('ol', 'play-chords', demo);
    label(list, 'progression');
    const pads = [0, 1, 2, 3].map(index => {
      const pad = el('button', 'play-chord', el('li', '', list));
      const roman = el('span', 'play-roman', pad);
      roman.setAttribute('aria-hidden', 'true');
      pad.addEventListener('click', () => start([moods[mood].chords[index]], index, 1.8));
      return { pad, roman, name: el('strong', '', pad), notes: el('span', 'play-notes', pad) };
    });
    const keys = keyboard(demo);

    const foot = el('div', 'play-foot', demo);
    const toggle = el('button', 'btn play-toggle', foot);
    const icon = el('span', 'play-toggle-icon', toggle);
    icon.setAttribute('aria-hidden', 'true');
    const toggleText = el('span', '', toggle);
    const key = el('p', 'play-key', foot);
    const live = el('p', 'play-status', foot);
    live.setAttribute('role', 'status');

    let sounding = [];
    function start(chords, first, seconds) {
      const started = audio.play(chords, seconds,
        index => { step = first + index; render(); },
        finished => { playing = false; status = sounding.length > 1 ? (finished ? 'finished' : 'stopped') : ''; render(); });
      sounding = chords;
      playing = started;
      status = started ? 'playing' : 'noSound';
      render();
    }
    toggle.addEventListener('click', () => { if (playing) audio.stop(); else start(moods[mood].chords, 0, 1.5); });
    keys.box.addEventListener('pointerdown', event => {
      const note = Number(event.target.dataset?.note);
      if (!note || event.button) return;
      audio.stop();
      audio.play([{ midi: [note] }], 1.2, () => keys.light([note]), render);
    });

    function render() {
      const { chords } = moods[mood];
      key.textContent = t(moods[mood].key);
      pads.forEach(({ pad, roman, name, notes }, index) => {
        roman.textContent = chords[index].roman;
        name.textContent = chords[index].name;
        notes.textContent = chords[index].notes;
        pad.classList.toggle('is-current', index === step);
        pad.classList.toggle('is-sounding', playing && index === step);
      });
      keys.light(chords[step].midi);
      keys.box.classList.toggle('is-sounding', playing);
      toggle.classList.toggle('is-playing', playing);
      toggleText.textContent = t(playing ? 'stop' : 'play');
      const message = !status ? '' : status === 'playing'
        ? `${t('playing')}: ${sounding.map(item => item.name).join(' – ')}` : t(status);
      if (live.textContent !== message) live.textContent = message;
    }
    bind(render);
  });
})();

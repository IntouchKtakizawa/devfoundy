/* DevFoundy Music player. Loaded by music-player.js, which owns the audio element, when music is first needed. */
(() => {
  'use strict';

  const script = document.currentScript;
  const tracks = window.DevFoundyTracks;
  const boot = window.DevFoundyMusic;
  if (!script || !boot || !Array.isArray(tracks) || !tracks.length || window.DevFoundyPlayer) return;

  const musicBase = new URL('music/', script.src);
  const siteRoot = new URL('../', script.src);
  const byId = new Map(tracks.map(track => [track.id, track]));
  const asset = (id, extension) => new URL(`${id}.${extension}`, musicBase).href;
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const SESSION_KEY = 'devfoundy-music';
  const VOLUME_KEY = 'devfoundy-music-volume';
  const CHANNEL_NAME = 'devfoundy-music';
  const REPEAT_MODES = ['off', 'all', 'one'];

  const STRINGS = {
    en: {
      player: 'Music player', nowPlaying: 'Now playing', play: 'Play', pause: 'Pause',
      playTrack: 'Play {title}', pauseTrack: 'Pause {title}', previous: 'Previous track', next: 'Next track',
      seek: 'Seek', position: '{current} of {total}', volume: 'Volume', mute: 'Mute', unmute: 'Unmute',
      shuffle: 'Shuffle', shuffleOn: 'Shuffle: on', shuffleOff: 'Shuffle: off', repeatOff: 'Repeat: off', repeatAll: 'Repeat: all', repeatOne: 'Repeat: one',
      expand: 'Open now playing', collapse: 'Close now playing', stop: 'Stop and close player',
      tracks: 'Tracks', credit: 'Creative Direction — Kenta Takizawa',
      disclosure: 'These tracks were created using AI-assisted music production.',
      buffering: 'Buffering…', resume: 'Resume: press play to continue.',
      error: 'This track could not be loaded. Press play to retry.',
      announce: 'Now playing: {title}', visualizer: 'Audio visualizer'
    },
    ja: {
      player: '音楽プレーヤー', nowPlaying: '再生中', play: '再生', pause: '一時停止',
      playTrack: '{title} を再生', pauseTrack: '{title} を一時停止', previous: '前の曲', next: '次の曲',
      seek: '再生位置', position: '{total} 中 {current}', volume: '音量', mute: 'ミュート', unmute: 'ミュート解除',
      shuffle: 'シャッフル', shuffleOn: 'シャッフル：オン', shuffleOff: 'シャッフル：オフ', repeatOff: 'リピート：オフ', repeatAll: 'リピート：全曲', repeatOne: 'リピート：1曲',
      expand: '再生画面を開く', collapse: '再生画面を閉じる', stop: '停止してプレーヤーを閉じる',
      tracks: '曲一覧', credit: 'クリエイティブディレクション — Kenta Takizawa',
      disclosure: 'これらの楽曲は、AIを活用した音楽制作で作られています。',
      buffering: '読み込み中…', resume: '再生ボタンを押すと再開します。',
      error: 'この曲を読み込めませんでした。再生ボタンで再試行してください。',
      announce: '再生中：{title}', visualizer: 'オーディオビジュアライザー'
    }
  };
  const t = (key, values) => {
    const table = STRINGS[root.dataset.language === 'ja' ? 'ja' : 'en'];
    return table[key].replace(/\{(\w+)\}/g, (match, name) => values?.[name] ?? match);
  };

  // Same wording as the page translations; titles stay in English.
  const GENRES_JA = {
    'Explosive alt rock': 'エクスプローシブ・オルタナロック',
    'Brooding alt rock': 'ブルーディング・オルタナロック',
    'Progressive metal': 'プログレッシブメタル',
    'Deathcore': 'デスコア',
    'Gothic metalcore': 'ゴシック・メタルコア',
    'Dark gothic metal': 'ダーク・ゴシックメタル',
    'Dark symphonic metal': 'ダーク・シンフォニックメタル'
  };
  const genre = track => (root.dataset.language === 'ja' && GENRES_JA[track.genre]) || track.genre;

  const storage = {
    read(area, key) { try { return JSON.parse(window[area].getItem(key)); } catch { return null; } },
    write(area, key, value) { try { window[area].setItem(key, JSON.stringify(value)); } catch {} },
    remove(area, key) { try { window[area].removeItem(key); } catch {} }
  };

  const state = {
    id: null,            // current track
    loadedId: null,      // track whose src is on the audio element
    wantPlaying: false,  // user intent; survives buffering and navigation
    pendingTime: 0,      // position to apply once metadata is known; null when audio.currentTime is truth
    shuffle: false,
    repeat: 'off',
    order: tracks.map(track => track.id),
    volume: 1,
    muted: false,
    active: false,       // dock visible
    status: '',          // '', 'buffering', 'resume', 'error'
    scrubbing: null      // seconds while the seek slider is being dragged
  };
  let actionCount = 0;   // cancels a delayed auto-resume when the visitor acts first
  let leaving = false;

  const { audio } = boot;

  /* ---------- helpers ---------- */

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const current = () => byId.get(state.id);
  const formatTime = seconds => {
    const whole = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
  };
  const duration = () => {
    if (state.loadedId === state.id && Number.isFinite(audio.duration) && audio.duration > 0) return audio.duration;
    return current()?.duration || 0;
  };
  const position = () => {
    if (state.pendingTime !== null) return state.pendingTime;
    return state.loadedId === state.id ? audio.currentTime : 0;
  };
  const setText = (node, text) => { if (node && node.textContent !== text) node.textContent = text; };
  const setAttr = (node, name, value) => { if (node && node.getAttribute(name) !== value) node.setAttribute(name, value); };

  /* ---------- markup ---------- */

  const svg = (body, extra = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" ${extra}>${body}</svg>`;
  const icon = {
    play: svg('<path d="M7 4.5v15l13-7.500z"/>', 'class="mp-icon-play"'),
    pause: svg('<path d="M6 4.500h4v15H6zM14 4.500h4v15h-4z"/>', 'class="mp-icon-pause"'),
    prev: svg('<path d="M5 5h2.5v14H5zM20 5v14L9 12z"/>'),
    next: svg('<path d="M16.500 5H19v14h-2.500zM4 5l11 7-11 7z"/>'),
    shuffle: svg('<path class="mp-stroke" d="M3 7h3c5 0 7 10 12 10h3M3 17h3c1.800 0 3.200-1.300 4.400-3M13.600 10c1.200-1.700 2.600-3 4.400-3h3M18.500 4.500 21 7l-2.500 2.500M18.500 14.500 21 17l-2.500 2.500"/>'),
    repeat: svg('<path class="mp-stroke" d="M17 3l3 3-3 3M20 6H8a4 4 0 0 0-4 4v1M7 21l-3-3 3-3M4 18h12a4 4 0 0 0 4-4v-1"/>'),
    volume: svg('<path d="M4 9h4l5-4.500v15L8 15H4z"/><path class="mp-stroke" d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>', 'class="mp-icon-volume"'),
    mutedVolume: svg('<path d="M4 9h4l5-4.500v15L8 15H4z"/><path class="mp-stroke" d="m16 9.500 5 5M21 9.500l-5 5"/>', 'class="mp-icon-muted"'),
    expand: svg('<path class="mp-stroke" d="m6 15 6-6 6 6"/>'),
    close: svg('<path class="mp-stroke" d="m6 6 12 12M18 6 6 18"/>')
  };
  const button = (action, content, extra = '') =>
    `<button type="button" class="mp-btn mp-${action}" data-mp="${action}" ${extra}>${content}</button>`;
  const transport = () => `<div class="mp-transport">
      ${button('shuffle', icon.shuffle)}
      ${button('prev', icon.prev)}
      ${button('toggle', icon.play + icon.pause)}
      ${button('next', icon.next)}
      ${button('repeat', `${icon.repeat}<span class="mp-repeat-one" aria-hidden="true">1</span>`)}
    </div>`;
  const timeline = () => `<div class="mp-timeline">
      <span class="mp-time" data-mp-current>0:00</span>
      <input type="range" class="mp-range mp-seek" data-mp="seek" min="0" max="1" step="0.1" value="0">
      <span class="mp-time" data-mp-total>0:00</span>
    </div>`;
  const volume = () => `<div class="mp-volume">
      ${button('mute', icon.volume + icon.mutedVolume)}
      <input type="range" class="mp-range mp-level" data-mp="volume" min="0" max="100" step="5" value="100">
    </div>`;

  const dock = document.createElement('section');
  dock.className = 'mp-dock';
  dock.hidden = true;
  dock.innerHTML = `
    <div class="mp-meta">
      <img class="mp-cover" data-mp-cover alt="" width="56" height="56">
      <div class="mp-text">
        <strong class="mp-title" data-mp-title lang="en"></strong>
        <span class="mp-genre" data-mp-genre></span>
        <span class="mp-status" data-mp-status></span>
      </div>
    </div>
    <div class="mp-center">${transport()}${timeline()}</div>
    <div class="mp-side">${volume()}${button('expand', icon.expand, 'aria-haspopup="dialog"')}${button('stop', icon.close)}</div>`;

  const dialog = document.createElement('dialog');
  dialog.className = 'mp-dialog';
  dialog.setAttribute('aria-labelledby', 'mp-dialog-title');
  dialog.innerHTML = `
    <div class="mp-sheet">
      <header class="mp-sheet-head">
        <span class="mp-heading" data-mp-heading></span>
        ${button('collapse', icon.close, 'autofocus')}
      </header>
      <div class="mp-stage">
        <div class="mp-art"><img data-mp-cover alt="" width="400" height="400"></div>
        <div class="mp-now">
          <h2 class="mp-title" id="mp-dialog-title" data-mp-title lang="en"></h2>
          <p class="mp-genre" data-mp-genre></p>
          <canvas class="mp-visualizer" data-mp-visualizer role="img"></canvas>
          <p class="mp-status" data-mp-status></p>
          ${timeline()}${transport()}${volume()}
        </div>
      </div>
      <div class="mp-queue">
        <h3 class="mp-heading" data-mp-tracks-heading></h3>
        <ol>${tracks.map(track => `<li><button type="button" class="mp-item" data-mp="pick" data-mp-id="${track.id}">
            <img src="" alt="" width="44" height="44" data-mp-thumb="${track.id}">
            <span class="mp-item-text"><span class="mp-item-title" lang="en"></span><span class="mp-item-genre"></span></span>
            <span class="mp-time">${formatTime(track.duration)}</span>
          </button></li>`).join('')}</ol>
      </div>
      <footer class="mp-credits"><p data-mp-credit></p><p data-mp-disclosure></p></footer>
    </div>
    <div class="mp-sr" role="status" data-mp-live></div>`;

  const live = document.createElement('div');
  live.className = 'mp-sr';
  live.setAttribute('role', 'status');

  // Track data is written as text, never as markup.
  dialog.querySelectorAll('.mp-item').forEach(item => {
    const track = byId.get(item.dataset.mpId);
    item.querySelector('.mp-item-title').textContent = track.title;
  });
  document.body.append(live, dock, dialog);

  const all = selector => [...dock.querySelectorAll(selector), ...dialog.querySelectorAll(selector)];
  const visualizer = dialog.querySelector('[data-mp-visualizer]');

  const announce = message => {
    const target = dialog.open ? dialog.querySelector('[data-mp-live]') : live;
    target.textContent = '';
    requestAnimationFrame(() => { target.textContent = message; });
  };

  /* ---------- rendering ---------- */

  function renderTime() {
    const total = duration();
    const now = clamp(state.scrubbing ?? position(), 0, total || Infinity);
    const text = t('position', { current: formatTime(now), total: formatTime(total) });
    all('[data-mp-current]').forEach(node => setText(node, formatTime(now)));
    all('[data-mp-total]').forEach(node => setText(node, formatTime(total)));
    all('[data-mp="seek"]').forEach(input => {
      input.max = String(total || 1);
      if (state.scrubbing === null) input.value = String(now);
      input.style.setProperty('--mp-fill', `${total ? (now / total) * 100 : 0}%`);
      setAttr(input, 'aria-valuetext', text);
    });
    drawCurrentWaves();
  }

  function renderStatus() {
    const text = state.status ? t(state.status) : '';
    all('[data-mp-status]').forEach(node => { setText(node, text); node.hidden = !text; });
    dock.classList.toggle('has-status', Boolean(text));
    dock.classList.toggle('is-error', state.status === 'error');
  }
  function setStatus(status) {
    if (state.status === status) return;
    state.status = status;
    renderStatus();
    if (status === 'error' || status === 'resume') announce(t(status));
  }

  function renderVolume() {
    all('[data-mp="mute"]').forEach(node => {
      const muted = state.muted || (volumeSupported && state.volume === 0);
      node.classList.toggle('is-muted', muted);
      setAttr(node, 'aria-label', t(muted ? 'unmute' : 'mute'));
      node.title = node.getAttribute('aria-label');
    });
    all('[data-mp="volume"]').forEach(input => {
      const percent = Math.round(state.volume * 100);
      input.hidden = !volumeSupported;
      input.value = String(percent);
      input.style.setProperty('--mp-fill', `${state.muted ? 0 : percent}%`);
      setAttr(input, 'aria-label', t('volume'));
      setAttr(input, 'aria-valuetext', `${percent}%`);
    });
  }

  function renderPageBindings() {
    document.querySelectorAll('[data-music-play]').forEach(node => {
      const track = byId.get(node.dataset.musicPlay);
      if (!track) return;
      const playing = state.wantPlaying && state.id === track.id;
      node.classList.toggle('is-playing', playing);
      setAttr(node, 'aria-label', t(playing ? 'pauseTrack' : 'playTrack', { title: track.title }));
    });
    document.querySelectorAll('[data-music-track]').forEach(node => {
      const isCurrent = state.active && state.id === node.dataset.musicTrack;
      node.classList.toggle('is-current', isCurrent);
      node.classList.toggle('is-playing', isCurrent && state.wantPlaying);
    });
  }

  function render() {
    const track = current();
    const label = (selector, key, title = true) => all(selector).forEach(node => {
      setAttr(node, 'aria-label', t(key));
      if (title) node.title = t(key);
    });
    setAttr(dock, 'aria-label', t('player'));
    setText(dialog.querySelector('[data-mp-heading]'), t('nowPlaying'));
    setText(dialog.querySelector('[data-mp-tracks-heading]'), t('tracks'));
    setText(dialog.querySelector('[data-mp-credit]'), t('credit'));
    setText(dialog.querySelector('[data-mp-disclosure]'), t('disclosure'));
    setAttr(visualizer, 'aria-label', t('visualizer'));
    label('[data-mp="prev"]', 'previous');
    label('[data-mp="next"]', 'next');
    label('[data-mp="toggle"]', state.wantPlaying ? 'pause' : 'play');
    label('[data-mp="shuffle"]', 'shuffle');
    label('[data-mp="repeat"]', `repeat${state.repeat[0].toUpperCase()}${state.repeat.slice(1)}`);
    label('[data-mp="seek"]', 'seek', false);
    label('[data-mp="expand"]', 'expand');
    label('[data-mp="collapse"]', 'collapse');
    label('[data-mp="stop"]', 'stop');
    all('[data-mp="toggle"]').forEach(node => {
      node.classList.toggle('is-playing', state.wantPlaying);
      node.classList.toggle('is-loading', state.status === 'buffering');
    });
    all('[data-mp="shuffle"]').forEach(node => setAttr(node, 'aria-pressed', String(state.shuffle)));
    all('[data-mp="repeat"]').forEach(node => { node.dataset.mode = state.repeat; });
    if (track) {
      all('[data-mp-title]').forEach(node => setText(node, track.title));
      all('[data-mp-genre]').forEach(node => setText(node, genre(track)));
      all('[data-mp-cover]').forEach(node => setAttr(node, 'src', asset(track.id, 'svg')));
    }
    dialog.querySelectorAll('.mp-item').forEach(item => {
      const isCurrent = item.dataset.mpId === state.id;
      setText(item.querySelector('.mp-item-genre'), genre(byId.get(item.dataset.mpId)));
      if (isCurrent) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
      item.classList.toggle('is-playing', isCurrent && state.wantPlaying);
    });
    renderVolume();
    renderStatus();
    renderTime();
    renderPageBindings();
    updateVisualizer();
  }

  function showDock(visible) {
    state.active = visible;
    dock.hidden = !visible;
    document.body.classList.toggle('mp-has-dock', visible);
    measureDock();
  }
  function measureDock() {
    root.style.setProperty('--mp-dock-space', dock.hidden ? '0px' : `${dock.offsetHeight}px`);
  }
  if ('ResizeObserver' in window) new ResizeObserver(measureDock).observe(dock);

  /* ---------- playback ---------- */

  function buildOrder(startId) {
    const ids = tracks.map(track => track.id);
    if (!state.shuffle) return ids;
    const rest = ids.filter(id => id !== startId);
    for (let i = rest.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    return startId ? [startId, ...rest] : rest;
  }

  // Changes the current track without touching the network.
  function select(id, time = 0) {
    if (state.loadedId && state.loadedId !== id) unload();
    if (pending && pending.id !== id) cancelLoad();
    const changed = state.id !== id;
    state.id = id;
    state.scrubbing = null;
    if (state.loadedId === id) seek(time);
    else state.pendingTime = time;
    if (changed) updateMetadata();
  }

  function unload() {
    cancelLoad();
    state.loadedId = null;
    if (!audio.hasAttribute('src')) return;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }

  /* Seeking (and Safari playback) needs byte ranges, and some static hosts answer 200 to a range
     request. The first load asks for two bytes: a 206 means the file can be streamed directly,
     otherwise the same response is read to the end and played from a blob URL. */
  let ranged = false;
  let pending = null;
  const blobs = new Map();

  /* Safari only lets an element start from inside a click, and a first download outlasts that. So
     boot.unlock() plays a moment of silence inside the click (see music-player.js). Audio events
     are ignored while no track is loaded (state.loadedId is null). */

  function cancelLoad() {
    pending?.controller.abort();
    pending = null;
  }

  async function load(id, url) {
    const request = { id, controller: new AbortController() };
    pending = request;
    try {
      const response = await fetch(url, { headers: { Range: 'bytes=0-1' }, signal: request.controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      let source = url;
      if (response.status === 206) {
        ranged = true;
        request.controller.abort();
      } else {
        source = URL.createObjectURL(new Blob([await response.arrayBuffer()], { type: 'audio/mp4' }));
        blobs.set(id, source);
      }
      if (pending !== request) return;
      pending = null;
      attach(id, source);
    } catch {
      if (pending !== request) return;
      pending = null;
      fail();
    }
  }

  function attach(id, source) {
    if (id !== state.id) return;
    state.loadedId = id;
    audio.src = source;
    if (state.wantPlaying) play();
    else {
      audio.load();
      state.status = '';
      render();
    }
  }

  // Stays synchronous up to audio.play() once a source is known, to keep the user activation.
  // After a first-time download Safari may refuse to start; the Resume state covers that.
  function play() {
    const track = current();
    if (!track) return;
    state.wantPlaying = true;
    state.status = '';
    if (state.loadedId !== track.id) {
      if (state.pendingTime === null) state.pendingTime = 0;
      const url = asset(track.id, 'm4a');
      const known = blobs.get(track.id) || (ranged ? url : null);
      if (!known) {
        state.status = 'buffering';
        boot.unlock();
        showDock(true);
        render();
        if (pending?.id !== track.id) {
          cancelLoad();
          load(track.id, url);
        }
        return;
      }
      cancelLoad();
      state.loadedId = track.id;
      audio.src = known;
    }
    if (audio.readyState < 3) state.status = 'buffering';
    showDock(true);
    render();
    const source = audio.src;
    audio.play()?.catch(error => {
      if (audio.src !== source || !state.wantPlaying || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') {
        state.wantPlaying = false;
        state.status = '';
        setStatus('resume');
        render();
      } else fail();
    });
  }

  function pause() {
    state.wantPlaying = false;
    if (state.status !== 'error') state.status = '';
    audio.pause();
    render();
    save();
  }

  function fail() {
    const at = position();
    state.wantPlaying = false;
    unload();
    state.pendingTime = at;
    state.status = '';
    setStatus('error');
    render();
  }

  function toggle(id = state.id) {
    actionCount += 1;
    if (!id) id = state.order[0];
    if (id !== state.id) { start(id); return; }
    if (state.wantPlaying) pause();
    else play();
  }

  function start(id, time = 0) {
    actionCount += 1;
    const changed = id !== state.id;
    if (state.shuffle && changed) state.order = buildOrder(id);
    select(id, time);
    play();
    if (changed) announce(t('announce', { title: byId.get(id).title }));
    save();
  }

  // Steps through the queue, keeping the paused/playing intent.
  function step(direction) {
    actionCount += 1;
    if (direction < 0 && position() > 3) { seek(0); return; }
    const index = state.order.indexOf(state.id);
    const id = state.order[(index + direction + state.order.length) % state.order.length];
    const resume = state.wantPlaying;
    select(id, 0);
    state.status = '';
    if (resume) play();
    else render();
    announce(t('announce', { title: byId.get(id).title }));
    save();
  }

  function seek(seconds) {
    const total = duration();
    const target = clamp(seconds, 0, total ? Math.max(0, total - 0.05) : 0);
    if (state.loadedId === state.id && audio.readyState >= 1) {
      state.pendingTime = null;
      audio.currentTime = target;
    } else state.pendingTime = target;
    renderTime();
    updateVisualizer();
    updatePositionState();
  }

  function toggleShuffle() {
    state.shuffle = !state.shuffle;
    state.order = buildOrder(state.id);
    render();
    announce(t(state.shuffle ? 'shuffleOn' : 'shuffleOff'));
    save();
  }

  function cycleRepeat() {
    state.repeat = REPEAT_MODES[(REPEAT_MODES.indexOf(state.repeat) + 1) % REPEAT_MODES.length];
    render();
    announce(t(`repeat${state.repeat[0].toUpperCase()}${state.repeat.slice(1)}`));
    save();
  }

  function stop() {
    actionCount += 1;
    const hadFocus = dock.contains(document.activeElement) || dialog.contains(document.activeElement);
    const last = state.id;
    state.wantPlaying = false;
    unload();
    state.id = null;
    state.pendingTime = 0;
    state.status = '';
    state.order = buildOrder(null);
    storage.remove('sessionStorage', SESSION_KEY);
    if (dialog.open) dialog.close();
    dock.classList.remove('is-restored');
    showDock(false);
    render();
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.playbackState = 'none';
    }
    if (hadFocus && last) document.querySelector(`[data-music-play="${CSS.escape(last)}"]`)?.focus();
  }

  /* ---------- volume ---------- */

  // iOS ignores element volume; detect by writing and reading back, now and a tick later.
  const probe = new Audio();
  probe.volume = 0.5;
  let volumeSupported = probe.volume === 0.5;
  setTimeout(() => {
    if (volumeSupported && probe.volume !== 0.5) { volumeSupported = false; renderVolume(); }
  }, 150);

  function applyVolume() {
    if (volumeSupported) audio.volume = state.volume;
    audio.muted = state.muted;
    renderVolume();
    storage.write('localStorage', VOLUME_KEY, { volume: state.volume, muted: state.muted });
  }
  function setVolume(value) {
    state.volume = clamp(value, 0, 1);
    state.muted = false;
    applyVolume();
    save();
  }
  function toggleMute() {
    if (volumeSupported && state.volume === 0) { state.volume = 0.5; state.muted = false; }
    else state.muted = !state.muted;
    applyVolume();
    save();
  }

  /* ---------- audio events ---------- */

  audio.addEventListener('loadedmetadata', () => {
    if (!state.loadedId) return;
    if (state.pendingTime !== null) {
      const target = state.pendingTime;
      state.pendingTime = null;
      if (target > 0 && target < audio.duration) audio.currentTime = target;
    }
    renderTime();
    updatePositionState();
  });
  audio.addEventListener('timeupdate', () => {
    renderTime();
    if (Date.now() - lastSave > 2000) save();
  });
  audio.addEventListener('durationchange', renderTime);
  audio.addEventListener('seeked', () => { renderTime(); updateVisualizer(); updatePositionState(); });
  const settle = () => { if (state.loadedId && state.status === 'buffering') { state.status = ''; render(); } };
  audio.addEventListener('waiting', () => { if (state.wantPlaying) { state.status = 'buffering'; render(); } });
  audio.addEventListener('canplay', settle);
  audio.addEventListener('playing', () => {
    if (audio.paused || !state.loadedId) return; // stale or silent-unlock event
    state.status = '';
    state.wantPlaying = true;
    render();
  });
  audio.addEventListener('play', () => {
    if (audio.paused || !state.loadedId) return;
    channel?.postMessage({ type: 'playing' });
    // Covers playback started outside this UI, e.g. hardware media keys.
    if (!state.wantPlaying) { state.wantPlaying = true; render(); }
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing';
  });
  audio.addEventListener('pause', () => {
    // Stale events arrive after a track switch; `ended` and page exit are handled elsewhere.
    if (!audio.paused || audio.ended || leaving) return;
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'paused';
    if (state.wantPlaying && state.loadedId) { state.wantPlaying = false; state.status = ''; render(); save(); }
  });
  audio.addEventListener('error', () => {
    if (audio.hasAttribute('src') && state.loadedId) fail();
  });
  audio.addEventListener('ended', () => {
    if (!state.loadedId) return;
    if (state.repeat === 'one') { audio.currentTime = 0; play(); return; }
    const index = state.order.indexOf(state.id);
    if (index === state.order.length - 1 && state.repeat === 'off') {
      seek(0);
      pause();
      return;
    }
    const id = state.order[(index + 1) % state.order.length];
    select(id, 0);
    play();
    announce(t('announce', { title: byId.get(id).title }));
    save();
  });

  /* ---------- persistence ---------- */

  let lastSave = 0;
  function save() {
    if (!state.active || !state.id) return;
    lastSave = Date.now();
    storage.write('sessionStorage', SESSION_KEY, {
      id: state.id, time: position(), playing: state.wantPlaying, volume: state.volume,
      muted: state.muted, shuffle: state.shuffle, repeat: state.repeat, order: state.order
    });
  }

  function readSession() {
    const saved = storage.read('sessionStorage', SESSION_KEY);
    return saved && byId.has(saved.id) ? saved : null;
  }

  function applySession(saved) {
    state.shuffle = saved.shuffle === true;
    state.repeat = REPEAT_MODES.includes(saved.repeat) ? saved.repeat : 'off';
    const order = Array.isArray(saved.order) ? saved.order : [];
    state.order = order.length === byId.size && new Set(order).size === byId.size && order.every(id => byId.has(id))
      ? order : buildOrder(saved.id);
    if (Number.isFinite(saved.volume)) state.volume = clamp(saved.volume, 0, 1);
    state.muted = saved.muted === true;
    state.wantPlaying = false;
    state.status = '';
    select(saved.id, Number.isFinite(saved.time) ? Math.max(0, saved.time) : 0);
    applyVolume();
    dock.classList.add('is-restored');
    showDock(true);
  }

  function cameFromThisSite() {
    if (performance.getEntriesByType('navigation')[0]?.type !== 'navigate' || !document.referrer) return false;
    try {
      const from = new URL(document.referrer);
      return from.origin === siteRoot.origin && from.pathname.startsWith(siteRoot.pathname);
    } catch { return false; }
  }

  let channel = null;
  let otherTabPlaying = false;
  function openChannel() {
    if (channel || !('BroadcastChannel' in window)) return;
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = ({ data }) => {
      if (data?.type === 'playing') {
        otherTabPlaying = true;
        if (state.wantPlaying) { actionCount += 1; pause(); }
      } else if (data?.type === 'query' && !audio.paused) channel.postMessage({ type: 'busy' });
      else if (data?.type === 'busy') otherTabPlaying = true;
    };
  }

  function restore() {
    const saved = readSession();
    if (!saved) return;
    applySession(saved);
    if (!saved.playing) { render(); return; }
    if (boot.returning || !cameFromThisSite()) { setStatus('resume'); render(); return; }
    // A link opened in a new tab copies sessionStorage; do not take over from a tab that is still playing.
    otherTabPlaying = false;
    channel?.postMessage({ type: 'query' });
    state.wantPlaying = true;
    state.status = 'buffering';
    render();
    const expected = actionCount;
    setTimeout(() => {
      if (actionCount !== expected) return;
      if (otherTabPlaying) { state.wantPlaying = false; state.status = ''; render(); }
      else play();
    }, channel ? 150 : 0);
  }

  window.addEventListener('pagehide', () => {
    save();
    leaving = true;
    actionCount += 1;
    audio.pause();
    channel?.close();
    channel = null;
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    leaving = false;
    openChannel();
    if (dialog.open) dialog.close();
    const saved = readSession();
    if (saved) {
      applySession(saved);
      if (saved.playing) setStatus('resume');
    } else {
      state.wantPlaying = false;
      unload();
      state.id = null;
      state.pendingTime = 0;
      state.status = '';
      showDock(false);
    }
    render();
  });

  /* ---------- media session ---------- */

  function updateMetadata() {
    const track = current();
    if (!track || !('mediaSession' in navigator) || !window.MediaMetadata) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: 'DevFoundy Music',
      album: t('credit'),
      artwork: [{ src: asset(track.id, 'svg'), sizes: 'any', type: 'image/svg+xml' }]
    });
  }
  function updatePositionState() {
    if (!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState) return;
    if (state.loadedId !== state.id || !Number.isFinite(audio.duration) || !audio.duration) return;
    try {
      navigator.mediaSession.setPositionState({
        duration: audio.duration, playbackRate: audio.playbackRate, position: Math.min(audio.currentTime, audio.duration)
      });
    } catch {}
  }
  if ('mediaSession' in navigator) {
    const handlers = {
      play: () => { actionCount += 1; play(); },
      pause: () => { actionCount += 1; pause(); },
      stop,
      previoustrack: () => step(-1),
      nexttrack: () => step(1),
      seekbackward: details => seek(position() - (details.seekOffset || 10)),
      seekforward: details => seek(position() + (details.seekOffset || 10)),
      seekto: details => seek(details.seekTime)
    };
    Object.entries(handlers).forEach(([action, handler]) => {
      try { navigator.mediaSession.setActionHandler(action, handler); } catch {}
    });
  }

  /* ---------- band data, visualizer, waveforms ---------- */

  const dataCache = new Map();
  const loaded = new Map();
  function loadData(id) {
    if (!dataCache.has(id)) {
      dataCache.set(id, fetch(asset(id, 'json'))
        .then(response => { if (!response.ok) throw new Error(String(response.status)); return response.json(); })
        .then(json => {
          const data = {
            fps: json.fps || 12,
            bands: json.bands || 24,
            values: Uint8Array.from(atob(json.data || ''), char => char.charCodeAt(0))
          };
          loaded.set(id, data);
          return data;
        })
        // Decorative only: playback carries on, and a later view retries.
        .catch(() => { dataCache.delete(id); return null; }));
    }
    return dataCache.get(id);
  }

  /* Waveform peaks for every track, in one small file written by the build. The band data above is
     about 140 KB a track, so it is only fetched for the visualizer. */
  let peaks = null;
  let peaksRequest = null;
  function loadPeaks() {
    peaksRequest ||= fetch(new URL('peaks.json', musicBase))
      .then(response => { if (!response.ok) throw new Error(String(response.status)); return response.json(); })
      .then(json => { peaks = json; })
      .catch(() => { peaksRequest = null; });
    return peaksRequest;
  }

  // Sizes the backing store to the CSS box; returns null while the canvas is not laid out.
  function prepare(canvas) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return null;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * scale);
    const pixelHeight = Math.round(height * scale);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    const context = canvas.getContext('2d');
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, width, height);
    return { context, width, height };
  }

  let frameRequest = 0;
  const averages = new WeakMap();
  function drawVisualizer() {
    const surface = prepare(visualizer);
    if (!surface) return;
    const { context, width, height } = surface;
    const data = loaded.get(state.id);
    const bands = data?.bands || 24;
    let levels = null;
    if (data && data.values.length >= bands) {
      const frames = Math.floor(data.values.length / bands);
      if (reducedMotion.matches) {
        if (!averages.has(data)) {
          const sums = new Array(bands).fill(0);
          for (let i = 0; i < frames * bands; i += 1) sums[i % bands] += data.values[i];
          averages.set(data, sums.map(sum => sum / frames));
        }
        levels = averages.get(data);
      } else {
        const exact = clamp(position() * data.fps, 0, frames - 1);
        const first = Math.floor(exact);
        const second = Math.min(first + 1, frames - 1);
        const mix = exact - first;
        levels = Array.from({ length: bands }, (_, band) =>
          data.values[first * bands + band] * (1 - mix) + data.values[second * bands + band] * mix);
      }
    }
    const gap = 3;
    const barWidth = Math.max(1, (width - gap * (bands - 1)) / bands);
    context.fillStyle = getComputedStyle(visualizer).color;
    for (let band = 0; band < bands; band += 1) {
      const barHeight = Math.max(2, ((levels?.[band] || 0) / 255) * height);
      context.fillRect(band * (barWidth + gap), height - barHeight, barWidth, barHeight);
    }
  }

  function updateVisualizer() {
    cancelAnimationFrame(frameRequest);
    frameRequest = 0;
    if (!dialog.open || !state.id) return;
    if (!loaded.has(state.id)) {
      const id = state.id;
      loadData(id).then(data => { if (data && state.id === id) updateVisualizer(); });
    }
    drawVisualizer();
    if (state.wantPlaying && !reducedMotion.matches && !document.hidden) {
      const tick = () => { drawVisualizer(); frameRequest = requestAnimationFrame(tick); };
      frameRequest = requestAnimationFrame(tick);
    }
  }
  reducedMotion.addEventListener?.('change', updateVisualizer);
  document.addEventListener('visibilitychange', updateVisualizer);

  const waves = new Map(); // canvas -> last drawn playhead bucket
  function drawWave(canvas) {
    const id = canvas.dataset.musicWave;
    const data = peaks?.[id];
    if (!data?.length) return;
    const surface = prepare(canvas);
    if (!surface) return;
    const { context, width, height } = surface;
    const isCurrent = state.active && state.id === id;
    const progress = isCurrent && duration() ? position() / duration() : 0;
    const style = getComputedStyle(canvas);
    const idle = style.getPropertyValue('--wave-idle').trim() || style.color;
    const count = Math.max(1, Math.min(data.length, Math.floor((width + 1) / 3)));
    const slot = width / count;
    for (let bar = 0; bar < count; bar += 1) {
      const from = Math.floor((bar * data.length) / count);
      const to = Math.max(from + 1, Math.floor(((bar + 1) * data.length) / count));
      const peak = Math.max(...data.slice(from, to));
      const barHeight = Math.max(2, (clamp(peak, 0, 100) / 100) * height);
      // With nothing playing the waveform shows in the idle colour.
      context.fillStyle = (bar + 0.5) / count <= progress ? style.color : idle;
      context.fillRect(bar * slot, (height - barHeight) / 2, Math.max(1, slot - 1), barHeight);
    }
  }
  function drawCurrentWaves() {
    waves.forEach((drawn, canvas) => {
      if (canvas.dataset.musicWave !== state.id && drawn === 0) return;
      const bucket = canvas.dataset.musicWave === state.id && duration()
        ? Math.round((position() / duration()) * canvas.clientWidth) : 0;
      if (bucket === drawn) return;
      waves.set(canvas, bucket);
      drawWave(canvas);
    });
  }
  const showWave = canvas => loadPeaks().then(() => drawWave(canvas));
  const viewObserver = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      viewObserver.unobserve(entry.target);
      showWave(entry.target);
    });
  }, { rootMargin: '120px' });
  const sizeObserver = 'ResizeObserver' in window && new ResizeObserver(entries => {
    entries.forEach(entry => drawWave(entry.target));
  });
  function registerWaves() {
    waves.forEach((_, canvas) => { if (!canvas.isConnected) waves.delete(canvas); });
    document.querySelectorAll('canvas[data-music-wave]').forEach(canvas => {
      if (waves.has(canvas) || !byId.has(canvas.dataset.musicWave)) return;
      waves.set(canvas, 0);
      if (viewObserver) viewObserver.observe(canvas);
      else showWave(canvas);
      if (sizeObserver) sizeObserver.observe(canvas);
    });
  }
  const redraw = () => { waves.forEach((_, canvas) => drawWave(canvas)); updateVisualizer(); };
  if (!sizeObserver) window.addEventListener('resize', redraw);
  else new ResizeObserver(updateVisualizer).observe(visualizer);

  /* ---------- input ---------- */

  const actions = {
    toggle: () => toggle(),
    prev: () => step(-1),
    next: () => step(1),
    shuffle: toggleShuffle,
    repeat: cycleRepeat,
    mute: toggleMute,
    stop,
    collapse: () => dialog.close(),
    expand: () => openDialog(),
    pick: node => toggle(node.dataset.mpId)
  };

  function openDialog() {
    if (dialog.open || typeof dialog.showModal !== 'function') return;
    if (!state.id) select(state.order[0]);
    dialog.querySelectorAll('[data-mp-thumb]').forEach(image => setAttr(image, 'src', asset(image.dataset.mpThumb, 'svg')));
    dialog.showModal();
    render();
  }
  dialog.addEventListener('close', () => { cancelAnimationFrame(frameRequest); frameRequest = 0; });
  // Close on a backdrop click only when the press started there too (not a slider drag ending outside).
  let pressedBackdrop = false;
  dialog.addEventListener('pointerdown', event => { pressedBackdrop = event.target === dialog; });
  dialog.addEventListener('click', event => { if (pressedBackdrop && event.target === dialog) dialog.close(); });

  function onClick(event) {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest('button[data-mp]');
    if (control && (dock.contains(control) || dialog.contains(control))) {
      actions[control.dataset.mp]?.(control);
      return;
    }
    const playButton = event.target.closest('[data-music-play]');
    if (playButton) {
      if (byId.has(playButton.dataset.musicPlay)) toggle(playButton.dataset.musicPlay);
      return;
    }
    if (event.target.closest('[data-music-open]')) { openDialog(); return; }
    const canvas = event.target.closest('canvas[data-music-wave]');
    if (!canvas || !byId.has(canvas.dataset.musicWave)) return;
    const id = canvas.dataset.musicWave;
    const box = canvas.getBoundingClientRect();
    const fraction = box.width ? clamp((event.clientX - box.left) / box.width, 0, 1) : 0;
    if (id !== state.id) { start(id, fraction * byId.get(id).duration); return; }
    actionCount += 1;
    seek(fraction * duration());
    if (!state.wantPlaying) play();
    else showDock(true);
    save();
  }
  document.addEventListener('click', onClick);

  [dock, dialog].forEach(surface => {
    surface.addEventListener('input', event => {
      const input = event.target;
      if (input.dataset.mp === 'volume') setVolume(Number(input.value) / 100);
      else if (input.dataset.mp === 'seek') { state.scrubbing = Number(input.value); renderTime(); }
    });
    surface.addEventListener('change', event => {
      if (event.target.dataset.mp !== 'seek') return;
      actionCount += 1;
      const target = Number(event.target.value);
      state.scrubbing = null;
      seek(target);
      save();
    });
    surface.addEventListener('focusout', event => {
      if (event.target.dataset?.mp === 'seek' && state.scrubbing !== null) { state.scrubbing = null; renderTime(); }
    });
    surface.addEventListener('keydown', event => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      const key = event.key;
      const isSeek = target.dataset.mp === 'seek';
      if (isSeek && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(key)) {
        const delta = key.startsWith('Page') ? 30 : 5;
        const direction = ['ArrowLeft', 'ArrowDown', 'PageDown'].includes(key) ? -1 : 1;
        event.preventDefault();
        actionCount += 1;
        seek(position() + direction * delta);
        save();
        return;
      }
      const isControl = target.matches('button, input, select, textarea, a');
      if (((key === ' ' && (!isControl || target.matches('input[type="range"]'))) || (key.toLowerCase() === 'k' && !target.matches('textarea, input:not([type="range"])'))) && !event.repeat) {
        event.preventDefault();
        toggle();
      } else if ((key === 'ArrowLeft' || key === 'ArrowRight') && !target.matches('input, select, textarea')) {
        event.preventDefault();
        actionCount += 1;
        seek(position() + (key === 'ArrowLeft' ? -5 : 5));
        save();
      }
    });
  });

  function commitScrub() {
    if (state.scrubbing === null) return;
    const target = state.scrubbing;
    state.scrubbing = null;
    actionCount += 1;
    seek(target);
    save();
  }
  // `change` does not fire when a drag returns to its starting value or a touch is cancelled.
  ['pointerup', 'pointercancel'].forEach(type => window.addEventListener(type, () => setTimeout(commitScrub)));

  /* ---------- page changes ---------- */

  const HOOKS = '[data-music-play], [data-music-track], canvas[data-music-wave]';
  let syncQueued = false;
  new MutationObserver(records => {
    const relevant = records.some(record => [...record.addedNodes].some(node =>
      node.nodeType === 1 && (node.matches(HOOKS) || node.querySelector(HOOKS))));
    if (!relevant || syncQueued) return;
    syncQueued = true;
    queueMicrotask(() => {
      syncQueued = false;
      registerWaves();
      renderPageBindings();
      drawCurrentWaves();
    });
  }).observe(document.body, { childList: true, subtree: true });

  new MutationObserver(redraw).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  // i18n.js restores the page's own labels before firing this, so every string is rewritten.
  window.addEventListener('devfoundy-language-change', () => { render(); updateMetadata(); });

  /* ---------- start ---------- */

  const preference = storage.read('localStorage', VOLUME_KEY);
  if (preference && Number.isFinite(preference.volume)) {
    state.volume = clamp(preference.volume, 0, 1);
    state.muted = preference.muted === true;
  }
  if (volumeSupported) audio.volume = state.volume;
  audio.muted = state.muted;

  window.DevFoundyPlayer = Object.freeze({ audio, open: openDialog });
  openChannel();
  registerWaves();
  const press = boot.ready();
  restore();
  render();
  /* The click that asked for the player, made before it was here to listen. */
  if (press?.target.isConnected) {
    /* Already resuming this very track: the press meant "play", so it must not toggle to pause. */
    if (press.target.dataset.musicPlay === state.id && state.wantPlaying) { actionCount += 1; play(); }
    else onClick(press);
  }
})();

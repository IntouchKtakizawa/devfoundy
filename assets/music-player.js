/*
 * DevFoundy Music, the part every page loads. The player itself is in
 * music-player-full.js and is only downloaded when it is needed: music carried
 * over from another page, a waveform coming into view, or a play button used.
 *
 * Safari only lets an audio element start from inside a click, and downloading
 * the player outlasts that moment. So the click itself plays a few milliseconds
 * of silence on the element the player will use. That unlocks the element, and
 * the player takes it over when it arrives.
 */
(() => {
  'use strict';
  const script = document.currentScript;
  if (!script || !Array.isArray(window.DevFoundyTracks) || !window.DevFoundyTracks.length || window.DevFoundyMusic) return;

  const SILENCE = 'data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
  const HOOKS = '[data-music-play], [data-music-open], canvas[data-music-wave]';
  const audio = new Audio();
  audio.preload = 'none';
  let unlocked = false;
  let request = null;
  let wanted = null; // the last control used while the player was on its way

  const boot = window.DevFoundyMusic = {
    audio,
    returning: false, // the page came back from the browser's cache: offer to resume, do not start
    unlock() {
      if (unlocked || !navigator.userActivation?.isActive) return;
      unlocked = true;
      audio.src = SILENCE;
      audio.play()?.catch(() => { unlocked = false; });
    },
    /* Called by the player once it is listening for clicks itself. */
    ready() {
      document.removeEventListener('click', onClick);
      const press = wanted;
      wanted = null;
      return press;
    }
  };

  function load() {
    request ||= new Promise((done, fail) => {
      const full = document.createElement('script');
      full.src = script.dataset.full ? new URL(script.dataset.full, location.href).href : script.src.replace('music-player.js', 'music-player-full.js');
      full.onload = done;
      /* A failed download can be tried again with the next press. */
      full.onerror = () => { full.remove(); request = null; wanted = null; fail(); };
      document.head.append(full);
    });
    request.catch(() => {});
  }

  function onClick(event) {
    const control = event.target instanceof Element && event.target.closest(HOOKS);
    if (!control) return;
    if (!control.matches('[data-music-open]')) boot.unlock();
    wanted = { target: control, clientX: event.clientX };
    load();
  }
  document.addEventListener('click', onClick);
  /* Start the download as soon as a press looks likely. */
  const warm = event => { if (event.target instanceof Element && event.target.closest(HOOKS)) load(); };
  document.addEventListener('pointerover', warm, { passive: true });
  document.addEventListener('focusin', warm);

  const session = () => { try { return sessionStorage.getItem('devfoundy-music'); } catch { return null; } };
  if (session()) load();
  window.addEventListener('pageshow', event => {
    if (event.persisted && !request && session()) { boot.returning = true; load(); }
  });

  const waves = document.querySelectorAll('canvas[data-music-wave]');
  if (waves.length) {
    const near = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { near.disconnect(); load(); }
    }, { rootMargin: '400px' });
    waves.forEach(canvas => near.observe(canvas));
  }

  /* Titles stay in English, so the page dictionaries only need these two words. */
  function label() {
    if (request) return;
    const titles = new Map(window.DevFoundyTracks.map(track => [track.id, track.title]));
    document.querySelectorAll('[data-music-play]').forEach(button => {
      const title = titles.get(button.dataset.musicPlay);
      if (title) button.setAttribute('aria-label', document.documentElement.dataset.language === 'ja' ? `${title} を再生` : `Play ${title}`);
    });
  }
  window.addEventListener('devfoundy-language-change', label);
})();

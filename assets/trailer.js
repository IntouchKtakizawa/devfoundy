// Swap a trailer poster for a real <video> only when the visitor presses play.
// No video bytes load before that, and the video never starts with sound unasked: the click is the ask.
(() => {
  const japanese = () => document.documentElement.dataset.language === 'ja';
  document.querySelectorAll('[data-trailer]').forEach(figure => {
    const button = figure.querySelector('.trailer-play');
    if (!button) return;
    button.addEventListener('click', () => {
      const frame = figure.querySelector('.trailer-frame');
      const video = document.createElement('video');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.poster = figure.dataset.poster;
      video.width = 1920;
      video.height = 1080;
      video.setAttribute('aria-label', japanese() ? figure.dataset.labelJa : figure.dataset.label);
      // WebM (VP9) first, then MP4; small screens get the 720p MP4.
      const sources = [
        [figure.dataset.webm, 'video/webm; codecs="vp9, opus"', '(min-width: 761px)'],
        [figure.dataset.mp4Small, 'video/mp4', '(max-width: 760px)'],
        [figure.dataset.mp4, 'video/mp4', null],
      ];
      for (const [src, type, media] of sources) {
        if (!src) continue;
        const source = document.createElement('source');
        source.src = src;
        source.type = type;
        if (media) source.media = media;
        video.append(source);
      }
      frame.replaceChildren(video);
      video.focus();
      // A click is a user gesture, so playing with sound is allowed; if the browser still refuses, the controls remain.
      video.play().catch(() => {});
    }, { once: true });
  });
})();

/* The track list and structured data on music.html, from assets/music/tracks.js. */
import { esc, read, SITE } from '../lib.mjs';

const tracks = JSON.parse(read('assets/music/tracks.js').replace(/^[^[]*/, '').replace(/;\s*$/, ''));

const COVERS = {
  'shattered-truths': 'a pane shattered from an off-centre impact into cream and orange shards on indigo',
  'dark-experiment': 'green scan lines bending around an orange disc on black',
  'the-reflection': 'nested arches mirrored in broken slices below a horizon',
  'who-am-i': 'concentric orange, cream, indigo and pink rings split by a dark vertical line',
  'broken-frequency': 'indigo and orange waveform bars knocked out of line on lime',
  'grey-mirrors': 'rotating grey squares closing in on an orange point',
  'relic-of-time': 'an hourglass built from cream and orange bands'
};
const clock = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';

export function musicTracks() {
  return `<ol class="tracks">
${tracks.map(({ id, title, genre, duration }) => `<li class="track" data-music-track="${id}">
<button type="button" class="track-play" data-music-play="${id}" aria-label="Play ${esc(title)}"><span class="mp-when-paused">${PLAY}</span><span class="mp-when-playing">${PAUSE}</span></button>
<img class="track-art" src="assets/music/${id}.svg" width="800" height="800" alt="${esc(`${title} cover art: ${COVERS[id]}`)}" loading="lazy">
<div class="track-name"><h3 lang="en" data-no-i18n>${esc(title)}</h3><p>${esc(genre)}</p></div>
<canvas class="track-wave" data-music-wave="${id}" aria-hidden="true"></canvas>
<span class="track-time" data-music-duration="${id}">${clock(duration)}</span>
</li>`).join('\n')}
</ol>`;
}

export function musicData() {
  const list = {
    '@context': 'https://schema.org', '@type': 'MusicPlaylist', name: 'DevFoundy Music', url: `${SITE}music`, numTracks: tracks.length,
    track: tracks.map(({ id, title, genre, duration }) => ({
      '@type': 'MusicRecording', name: title, genre, duration: `PT${Math.floor(duration / 60)}M${Math.floor(duration % 60)}S`, url: `${SITE}music`, image: `${SITE}assets/music/${id}.svg`
    }))
  };
  return `<script type="application/ld+json">${JSON.stringify(list)}</script>`;
}

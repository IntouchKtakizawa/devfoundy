/* assets/music/peaks.json: the waveform of every track in one small file, so a page can draw them without the visualizer's band data. */
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { read, ROOT } from '../lib.mjs';

export function pages() {
  const ids = readdirSync(join(ROOT, 'assets/music')).filter(f => f.endsWith('.json') && f !== 'peaks.json').map(f => f.slice(0, -5)).sort();
  return [{ path: 'assets/music/peaks.json', content: JSON.stringify(Object.fromEntries(ids.map(id => [id, JSON.parse(read(`assets/music/${id}.json`)).peaks]))) }];
}

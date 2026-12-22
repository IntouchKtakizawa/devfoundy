#!/usr/bin/env node
/*
 * Local preview that answers like the live host. No dependencies.
 *
 *   node scripts/serve.mjs [port]     then visit http://localhost:8000
 *
 * Pages have no ".html" in their address, a wrong address gets 404.html with
 * status 404, and range requests are ignored, as they are on the live site.
 */
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, sep } from 'node:path';
import { ROOT } from './site/lib.mjs';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.xml': 'application/xml',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2',
  '.m4a': 'audio/mp4', '.mp4': 'video/mp4', '.webm': 'video/webm', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.py': 'text/plain; charset=utf-8'
};
const port = Number(process.argv[2]) || 8000;
const isFile = path => { try { return path.startsWith(ROOT + sep) && statSync(path).isFile(); } catch { return false; } };

createServer((request, response) => {
  const { pathname, search } = new URL(request.url, 'http://localhost');
  let path;
  try { path = decodeURIComponent(pathname); } catch { path = '/not a page'; }
  if (path.endsWith('.html') && isFile(join(ROOT, path))) {
    response.writeHead(307, { location: pathname.replace(/(index)?\.html$/, '') + search }).end();
    return;
  }
  const file = join(ROOT, path);
  const found = [file, `${file}.html`, join(file, 'index.html')].find(isFile);
  const send = found || join(ROOT, '404.html');
  response.writeHead(found ? 200 : 404, { 'content-type': TYPES[extname(send)] || 'application/octet-stream', 'cache-control': 'no-cache' });
  createReadStream(send).pipe(response);
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));

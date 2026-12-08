import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '0.0.0.0';
const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/catalog.js', ['catalog.js', 'text/javascript; charset=utf-8']]
]);
const dist = new URL('./dist/', import.meta.url);
const root = (await stat(dist).catch(() => null))?.isDirectory() ? dist : new URL('./', import.meta.url);

createServer(async (request, response) => {
  const route = files.get(new URL(request.url, 'http://localhost').pathname);
  if (!route || !['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
    return;
  }
  try {
    const body = await readFile(new URL(route[0], root));
    response.writeHead(200, { 'Content-Type': route[1], 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {
    response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Unable to load page');
  }
}).listen(port, host, () => console.log(`Site ready at http://${host}:${port}`));

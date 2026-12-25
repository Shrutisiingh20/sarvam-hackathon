// Local server: the same pages and api/ functions that run on Vercel.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const port = Number(process.env.PORT || 8000);
const root = path.resolve('public');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' };

http.createServer(async (req, res) => {
  try {
    const url = new URL(`http://${req.headers.host}${req.url}`);
    const api = /^\/api\/([a-z][a-z-]*)$/.exec(url.pathname);
    if (api) {
      const handler = (await import(`./api/${api[1]}.js`))[req.method];
      if (!handler) { res.writeHead(405).end(); return; }
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const answer = await handler(new Request(url, {
        method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined,
      }));
      res.writeHead(answer.status, Object.fromEntries(answer.headers));
      res.end(Buffer.from(await answer.arrayBuffer()));
      return;
    }
    const file = path.join(root, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
    if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  } catch (error) {
    const missing = error.code === 'ENOENT' || error.code === 'ERR_MODULE_NOT_FOUND';
    if (!missing) console.error(error);
    res.writeHead(missing ? 404 : 500).end();
  }
}).listen(port, '127.0.0.1', () => console.log(`Open http://localhost:${port}`));

// Serve dist/ com os mesmos cabeçalhos de segurança do .htaccess (para testes locais).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const root = new URL('../dist/', import.meta.url).pathname;
const port = Number(process.argv[2] ?? 4322);
const tipos = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain' };
const htaccess = await readFile(join(root, '.htaccess'), 'utf8');
const csp = htaccess.match(/Content-Security-Policy "([^"]+)"/)[1].replace(' upgrade-insecure-requests', '');
// A mesma regra de língua que o Apache usa para "/"
const linguaPt = new RegExp(htaccess.match(/HTTP:Accept-Language\} "([^"]+)"/)[1], 'i');
createServer(async (req, res) => {
  let p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (p === '/') {
    const destino = linguaPt.test(req.headers['accept-language'] ?? '') ? '/pt/' : '/en/';
    res.writeHead(302, { Location: destino, Vary: 'Accept-Language', 'Cache-Control': 'no-store' }).end();
    return;
  }
  if (p.endsWith('/')) p += 'index.html';
  const f = join(root, p);
  if (!f.startsWith(root)) { res.writeHead(403).end(); return; }
  const h = { 'Content-Security-Policy': csp, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'DENY' };
  try {
    const body = await readFile(f);
    res.writeHead(200, { ...h, 'Content-Type': tipos[extname(f)] ?? 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404, { ...h, 'Content-Type': tipos['.html'] }).end(await readFile(join(root, '404.html')));
  }
}).listen(port, '127.0.0.1', () => console.log(`dist em http://127.0.0.1:${port}/`));

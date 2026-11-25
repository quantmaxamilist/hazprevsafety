// Tiny Vercel-style static server for checking the production build:
// cleanUrls (/about -> about.html), vercel.json 301s, 404.html fallback.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..', 'dist');
const port = +(process.argv[2] || 4358);
const redirects = Object.fromEntries(JSON.parse(fs.readFileSync(path.resolve(root, '..', 'vercel.json'), 'utf8')).redirects.map((r) => [r.source, r.destination]));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.woff': 'font/woff', '.xml': 'application/xml', '.txt': 'text/plain', '.pdf': 'application/pdf' };
http
  .createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
    if (redirects[p]) return res.writeHead(301, { Location: redirects[p] }).end();
    const tryFiles = [p, p + '.html', path.join(p, 'index.html')].map((f) => path.join(root, f));
    let file = tryFiles.find((f) => f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isFile());
    let status = 200;
    if (!file) { file = path.join(root, '404.html'); status = 404; }
    const stat = fs.statSync(file);
    const type = types[path.extname(file)] || 'application/octet-stream';
    const range = req.headers.range && /bytes=(\d+)-(\d*)/.exec(req.headers.range);
    if (range && status === 200) {
      const start = +range[1], end = range[2] ? +range[2] : stat.size - 1;
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 });
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(status, { 'Content-Type': type, 'Content-Length': stat.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=600' });
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, () => console.log('dist on http://localhost:' + port));

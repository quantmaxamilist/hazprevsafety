// Crawls the built site: every internal link and asset reference must resolve, and every old
// Shopify URL must answer (same address, or one 301 to a live page).
import fs from 'node:fs';
import path from 'node:path';
const B = 'http://localhost:' + (process.argv[2] || 4358);
const root = path.resolve(import.meta.dirname, '..');
const seen = new Map();
const queue = ['/'];
const bad = [];
const fetchOne = async (u) => fetch(B + u, { redirect: 'manual' });
while (queue.length) {
  const u = queue.shift();
  if (seen.has(u)) continue;
  const r = await fetchOne(u);
  seen.set(u, r.status);
  if (r.status !== 200) { bad.push([u, r.status]); continue; }
  if (!(r.headers.get('content-type') || '').includes('text/html')) continue;
  const html = await r.text();
  for (const m of html.matchAll(/(?:href|src|poster|data-src-l|data-src-s)="([^"#]+)(?:#[^"]*)?"/g)) {
    let h = m[1].replace(/&amp;/g, '&');
    if (/^(https?:|mailto:|tel:|data:|\/\/)/.test(h)) continue;
    const abs = decodeURIComponent(new URL(h, B + u).pathname);
    if (!seen.has(abs) && !queue.includes(abs)) queue.push(abs);
  }
}
const pages = [...seen].filter(([u]) => !/\.[a-z0-9]{2,5}$/i.test(u)).length;
console.log(`crawled ${seen.size} URLs (${pages} pages, ${seen.size - pages} assets); broken: ${bad.length}`);
bad.slice(0, 20).forEach((b) => console.log('  BROKEN', b[1], b[0]));

// old URLs: everything in the old sitemaps + nav
const old = new Set(['/', '/collections', '/collections/all', '/cart', '/search', '/blogs/news', '/blogs/projects-and-case-studies', '/policies/privacy-policy', '/policies/terms-of-service', '/policies/refund-policy', '/policies/contact-information']);
for (const f of fs.readdirSync(path.join(root, '_src', 'sitemaps'))) {
  for (const m of fs.readFileSync(path.join(root, '_src', 'sitemaps', f), 'utf8').matchAll(/<loc>https:\/\/www\.hazprevsafety\.com([^<]*)<\/loc>/g)) old.add(decodeURIComponent(m[1] || '/'));
}
let ok = 0, redirected = 0;
const oldBad = [];
for (const u of old) {
  let r = await fetchOne(encodeURI(u));
  if (r.status === 301) {
    const to = r.headers.get('location');
    const r2 = await fetchOne(to);
    if (r2.status === 200) redirected++; else oldBad.push([u, '301 -> ' + to + ' -> ' + r2.status]);
  } else if (r.status === 200) ok++;
  else oldBad.push([u, r.status]);
}
console.log(`old URLs: ${old.size} checked — ${ok} unchanged (200), ${redirected} redirected once (301 -> 200), ${oldBad.length} failing`);
oldBad.slice(0, 20).forEach((b) => console.log('  OLD FAIL', b[1], b[0]));

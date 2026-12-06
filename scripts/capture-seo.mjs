// Reads the live store's <title> and meta description for every product and collection page.
// Shopify's public product feed does not include these "search engine listing" fields, so they
// have to come from the pages themselves. One request every 3 seconds; backs off on 429 and
// gives up rather than push. Output: _src/seo.json (resumable).
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const B = 'https://www.hazprevsafety.com';
const outFile = path.join(root, '_src', 'seo.json');
const products = JSON.parse(fs.readFileSync(path.join(root, 'src/data/generated/products.json'), 'utf8')).map((p) => '/products/' + p.handle);
const cols = JSON.parse(fs.readFileSync(path.join(root, 'src/data/generated/collections.json'), 'utf8')).map((c) => '/collections/' + c.handle);
const urls = ['/', '/collections', '/collections/all', ...cols, ...products];
const done = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : {};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const page = await browser.newPage();
const first = await page.goto(B + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
console.log('home', first.status());
if (first.status() !== 200) { console.log('STOP: the store did not serve the home page to this browser'); await browser.close(); process.exit(2); }
let fails = 0;
for (const u of urls) {
  if (done[u]) continue;
  let got = null;
  for (let attempt = 0; attempt < 3 && !got; attempt++) {
    const r = await page.evaluate(async (url) => {
      try {
        const res = await fetch(url, { headers: { Accept: 'text/html' } });
        if (!res.ok) return { status: res.status, retry: res.headers.get('retry-after') };
        const d = new DOMParser().parseFromString(await res.text(), 'text/html');
        return { status: 200, title: d.title.trim().replace(/\s+/g, ' '), desc: d.querySelector('meta[name="description"]')?.getAttribute('content') ?? null, h1: d.querySelectorAll('h1').length };
      } catch (e) { return { status: 0, err: String(e.message).slice(0, 80) }; }
    }, encodeURI(u));
    if (r.status === 200) got = r;
    else { console.log('  ', r.status, u, 'backing off'); await wait(((+r.retry || 60) + 20) * 1000); }
  }
  if (got) { done[u] = got; fails = 0; fs.writeFileSync(outFile, JSON.stringify(done, null, 1)); }
  else if (++fails >= 3) { console.log('STOP: three pages in a row refused; leaving the rest'); break; }
  if (Object.keys(done).length % 25 === 0) console.log(Object.keys(done).length, '/', urls.length);
  await wait(3000);
}
console.log('DONE', Object.keys(done).length, '/', urls.length);
await browser.close();

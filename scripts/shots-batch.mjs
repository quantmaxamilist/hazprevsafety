// Batch viewport screenshots: node scripts/shots-batch.mjs outDir width height name=/path[@y] ...
import puppeteer from 'puppeteer-core';
const [outDir, w, h, ...items] = process.argv.slice(2);
const W = +w, H = +h;
const port = process.env.PORT || 4357;
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=metal', '--autoplay-policy=no-user-gesture-required', `--window-size=${W},${H}`] });
for (const it of items) {
  const [name, rest] = it.split('=');
  const [path, y] = rest.split('@');
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: W < 700, hasTouch: W < 700 });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 160)));
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + String(e.message).slice(0, 160)));
  await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('hz-intro', '1'); } catch {} });
  await page.goto(`http://localhost:${port}${path}`, { waitUntil: 'networkidle2', timeout: 60000 }).catch((e) => errors.push('GOTO ' + e.message.slice(0, 80)));
  await new Promise((r) => setTimeout(r, 1100));
  if (y) { await page.evaluate((yy) => window.scrollTo({ top: +yy, behavior: 'instant' }), y); await new Promise((r) => setTimeout(r, 1200)); }
  await page.screenshot({ path: `${outDir}/${name}.jpg`, type: 'jpeg', quality: 70 });
  const info = await page.evaluate(() => ({ h1: document.querySelectorAll('h1').length, ox: document.documentElement.scrollWidth - document.documentElement.clientWidth, H: document.documentElement.scrollHeight }));
  console.log(name, JSON.stringify(info), errors.length ? 'ERR ' + JSON.stringify([...new Set(errors)].slice(0, 3)) : '');
  await page.close();
}
await browser.close();

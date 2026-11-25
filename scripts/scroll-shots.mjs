// Scrolls a page like a visitor (viewport steps) and saves one frame per step, so reveals, lazy
// images and the 3D stage are captured in their real state.
//   node scripts/scroll-shots.mjs outDir name /path 1440 900 [--step=0.9] [--wait=900] [--max=14]
import puppeteer from 'puppeteer-core';
const [outDir, name, path, w = '1440', h = '900', ...flags] = process.argv.slice(2);
const opt = Object.fromEntries(flags.map((f) => { const [k, ...v] = f.replace(/^--/, '').split('='); return [k, v.length ? v.join('=') : true]; }));
const W = +w, H = +h;
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=metal', '--autoplay-policy=no-user-gesture-required', `--window-size=${W},${H}`] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: W < 700, hasTouch: W < 700 });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
page.on('pageerror', (e) => errors.push('PAGEERROR ' + String(e.message).slice(0, 200)));
await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('hz-intro', '1'); } catch {} });
await page.goto('http://localhost:' + (opt.port || 4357) + path, { waitUntil: 'networkidle2', timeout: 60000 }).catch((e) => errors.push('GOTO ' + e.message));
await new Promise((r) => setTimeout(r, 1500));
const total = await page.evaluate(() => document.documentElement.scrollHeight);
const step = Math.round(H * +(opt.step || 0.9));
const max = +(opt.max || 16);
let i = 0, overflow = 0;
for (let y = 0; y < total - 10 && i < max; y += step, i++) {
  await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y);
  await new Promise((r) => setTimeout(r, +(opt.wait || 900) + (i === 0 ? 600 : 0)));
  const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  overflow = Math.max(overflow, sw);
  await page.screenshot({ path: `${outDir}/${name}_${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 70 });
}
console.log(name, 'frames', i, 'height', total, 'overflowX', overflow, errors.length ? 'ERRORS ' + JSON.stringify([...new Set(errors)].slice(0, 5)) : 'no errors');
await browser.close();

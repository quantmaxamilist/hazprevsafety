// Real-time recordings of the motion pieces.
//   node scripts/record.mjs out.webm <intro|stage> 1440 900 [path]
import puppeteer from 'puppeteer-core';
const [out, what, w = '1440', h = '900', path = '/'] = process.argv.slice(2);
const W = +w, H = +h, B = 'http://localhost:' + (process.env.PORT || 4357);
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=metal', '--autoplay-policy=no-user-gesture-required', `--window-size=${W},${H}`] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: W < 700, hasTouch: W < 700 });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
if (what === 'intro') {
  // warm the cache first so the recording shows a normal (cached-assets) first paint
  await page.goto(B + path, { waitUntil: 'networkidle2' });
  await page.evaluate(() => sessionStorage.removeItem('hz-intro'));
  await page.goto('about:blank');
  const rec = await page.screencast({ path: out });
  await page.goto(B + path, { waitUntil: 'domcontentloaded' });
  await wait(5200);
  await rec.stop();
} else {
  await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('hz-intro', '1'); } catch {} });
  await page.goto(B + path, { waitUntil: 'networkidle2' });
  await wait(2500); // three.js loads in idle time
  const y = await page.evaluate(() => { const r = document.querySelector('[data-stage-view]').getBoundingClientRect(); return r.top + scrollY - Math.max(70, (innerHeight - r.height) / 2); });
  await page.evaluate((yy) => window.scrollTo({ top: yy - 700, behavior: 'instant' }), y);
  await wait(400);
  const rec = await page.screencast({ path: out });
  // scroll into view with real wheel input
  for (let i = 0; i < 14; i++) { await page.mouse.wheel({ deltaY: 50 }); await wait(40); }
  await wait(5600);
  if (W > 900) { await page.hover('[data-zone]:last-child'); await wait(900); await page.hover('[data-zone]:first-child'); await wait(900); }
  await rec.stop();
}
await browser.close();
console.log('recorded', out);

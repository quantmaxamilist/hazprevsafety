// Renders the static fallbacks from the live page: the 3D stage poster and the touch icon.
import puppeteer from 'puppeteer-core';
const B = 'http://localhost:' + (process.env.PORT || 4357);
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=metal', '--window-size=1440,1000'] });
const page = await browser.newPage();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 2 });
await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('hz-intro', '1'); } catch {} });
for (const [url, file] of [['/', 'stage-turbine-poster.jpg']]) {
  await page.goto(B + url, { waitUntil: 'networkidle2' });
  await wait(2600);
  await page.evaluate(() => document.querySelector('[data-stage-view]').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await wait(600);
  await page.evaluate(() => { window.__stage.finish(); document.querySelector('[data-stage-replay]').hidden = true; document.querySelector('.stage__cap').style.visibility = 'hidden'; document.querySelector('[data-cursor]').style.display = 'none'; });
  await wait(1500);
  const el = await page.$('[data-stage-view]');
  await el.screenshot({ path: 'public/media/' + file, type: 'jpeg', quality: 84 });
}
// touch icon + social card mark
await page.setViewport({ width: 180, height: 180, deviceScaleFactor: 1 });
await page.setContent(`<body style="margin:0;background:#0b0d0e;display:grid;place-items:center;height:180px"><svg width="120" height="124" viewBox="100 0 700 720"><path fill="#fff" d="M140 290 237 207v221l-97 79zM402 118 499 35v260l-97 35zM402 440 499 392v220l-97 75z"/><path fill="#ff914d" d="M140 550C290 408 520 290 768 275v17C570 312 330 440 140 685z"/></svg></body>`);
await page.screenshot({ path: 'public/apple-touch-icon.png' });
await browser.close();
console.log('assets written');

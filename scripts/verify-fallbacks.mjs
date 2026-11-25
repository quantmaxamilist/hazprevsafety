// Reduced motion and no-WebGL must both show the poster image and the full list, with no intro.
import puppeteer from 'puppeteer-core';
const B = 'http://localhost:' + (process.argv[2] || 4358);
const out = process.argv[3];
for (const mode of ['reduced-motion', 'no-webgl']) {
  const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: mode === 'no-webgl' ? ['--disable-3d-apis', '--window-size=1440,900'] : ['--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=metal', '--window-size=1440,900'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  if (mode === 'reduced-motion') await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 120)));
  await page.goto(B + '/', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));
  const top = await page.evaluate(() => ({ intro: !!document.querySelector('[data-intro]'), heroReady: document.querySelector('[data-hero]').classList.contains('is-ready'), videoSrc: !!document.querySelector('[data-hero-video]').getAttribute('src'), h1Visible: getComputedStyle(document.querySelector('h1')).opacity }));
  await page.evaluate(() => document.querySelector('[data-stage-view]').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await new Promise((r) => setTimeout(r, 1800));
  const st = await page.evaluate(() => { const s = document.querySelector('[data-stage]'); const p = s.querySelector('.stage__poster'); return { classes: s.className.replace(/astro-\w+/g, '').trim(), posterShown: getComputedStyle(p).display !== 'none' && p.complete && p.naturalWidth > 0, canvasShown: getComputedStyle(s.querySelector('canvas')).display !== 'none', listOpacity: getComputedStyle(s.querySelector('.stage__list')).opacity }; });
  if (out) await page.screenshot({ path: `${out}/fallback-${mode}.jpg`, type: 'jpeg', quality: 70 });
  console.log(mode, JSON.stringify({ ...top, ...st }), errors.length ? 'ERRORS ' + JSON.stringify(errors) : 'no errors');
  await browser.close();
}

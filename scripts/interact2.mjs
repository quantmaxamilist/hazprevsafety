// Drives the reworked site: the four menus, add-to-kit from a product page and a workwear line,
// the kit drawer, the Kit Builder quote step and the quote form prefill. Saves a frame of each.
//   node scripts/interact2.mjs outDir [width height]
import puppeteer from 'puppeteer-core';
const [outDir, w = '1440', h = '900'] = process.argv.slice(2);
const W = +w, H = +h, B = 'http://localhost:' + (process.env.PORT || 4357);
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=metal', `--window-size=${W},${H}`] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: W < 700, hasTouch: W < 700 });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 160)));
page.on('pageerror', (e) => errors.push('PAGEERROR ' + String(e.message).slice(0, 160)));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (n) => page.screenshot({ path: `${outDir}/i_${n}.jpg`, type: 'jpeg', quality: 70 });
const log = (...a) => console.log(...a);

await page.goto(B + '/', { waitUntil: 'networkidle2' });
await wait(700);
if (W > 1240) {
  const triggers = await page.$$('[data-mega-trigger]');
  for (let i = 0; i < triggers.length; i++) {
    await triggers[i].hover();
    await wait(450);
    if (i === 2) {
      await page.hover('[data-fly-cat="first-aid"]');
      await wait(250);
    }
    await shot(`menu${i}`);
  }
  await page.mouse.move(700, 800);
  await wait(300);
} else {
  await page.click('[data-menu-open]');
  await wait(450);
  await page.evaluate(() => (document.querySelectorAll('.mnav__grp')[0].open = true));
  await wait(200);
  await shot('menu-mobile');
  await page.click('[data-menu-close]');
  await wait(400);
}

// product page: pick an option, add to kit
await page.goto(B + '/products/oil-spill-kit-2', { waitUntil: 'networkidle2' });
await wait(700);
await shot('product');
await page.evaluate(() => document.querySelectorAll('input[data-variant]')[1]?.click());
await page.evaluate(() => document.querySelector('[data-buy] [data-add-kit]').click());
await wait(600);
await shot('product-added');
log('toast:', await page.$eval('[data-toast-text]', (n) => n.textContent));
// workwear line with a size
await page.goto(B + '/workwear-ppe', { waitUntil: 'networkidle2' });
await wait(500);
await page.evaluate(() => {
  const row = document.querySelector('#fr-arc-flash [data-buy]');
  row.querySelector('[data-size]').value = 'L';
  row.querySelector('[data-add-kit]').click();
});
await wait(400);
await page.click('[data-kit-open]');
await wait(500);
await shot('drawer');
log('kit count:', await page.$eval('[data-kit-count]', (n) => n.textContent));
await page.click('[data-kit-close]');
await wait(400);
// Kit Builder quote step shows both
await page.goto(B + '/kit-builder?view=quote', { waitUntil: 'networkidle2' });
await wait(700);
await shot('kb-quote');
log('kb quote lines:', await page.$$eval('.qi', (n) => n.map((x) => x.textContent.replace(/\s+/g, ' ').trim().slice(0, 70))));
// sector preselect + kit preselect
await page.goto(B + '/kit-builder?sector=' + encodeURIComponent('Data Centres & Electrical') + '&kit=employee', { waitUntil: 'networkidle2' });
await wait(700);
await shot('kb-build');
log('kb pill:', await page.$eval('[data-sector-pill]', (n) => n.textContent), '| screen3 visible:', await page.$eval('[data-screen="3"]', (n) => !n.hidden));
// quote form prefill + kit summary
await page.goto(B + '/request-a-quote?product=' + encodeURIComponent('Class 7 ADR Kit') + '&datasheet=1&sector=haulage-adr', { waitUntil: 'networkidle2' });
await wait(600);
await shot('quote');
log('prefill:', JSON.stringify(await page.$eval('[data-prefill]', (n) => n.value)), '| sector:', await page.$eval('[name="Sector"]', (n) => n.value), '| kit box shown:', await page.$eval('[data-kit-summary]', (n) => !n.hidden));
await page.type('[name="Name"]', 'Test Person');
await page.type('[name="Company"]', 'Test Co');
await page.type('[name="Email"]', 'test@example.com');
await page.type('[name="Phone"]', '01234 567890');
let posted = false;
page.on('request', (r) => {
  if (/formspree/.test(r.url())) posted = true;
});
await page.evaluate(() => document.querySelector('[data-form="quote"] [type="submit"]').click());
await wait(800);
await shot('quote-sent');
log('posted (should be false):', posted, '| ok shown:', await page.$eval('[data-form-ok="quote"]', (n) => !n.hidden));
log(errors.length ? 'ERRORS ' + JSON.stringify([...new Set(errors)]) : 'no console errors');
await browser.close();

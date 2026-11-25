// Drives the interactive parts (mega menu, cart, search, kit builder) and saves a frame of each.
import puppeteer from 'puppeteer-core';
const [outDir, w = '1440', h = '900'] = process.argv.slice(2);
const W = +w, H = +h, B = 'http://localhost:' + (process.env.PORT || 4357);
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=metal', `--window-size=${W},${H}`] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: W < 700, hasTouch: W < 700 });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 160)));
page.on('pageerror', (e) => errors.push('PAGEERROR ' + String(e.message).slice(0, 160)));
await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('hz-intro', '1'); } catch {} });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (n) => page.screenshot({ path: `${outDir}/x_${n}.jpg`, type: 'jpeg', quality: 70 });
const log = (...a) => console.log(...a);

await page.goto(B + '/', { waitUntil: 'networkidle2' }); await wait(900);
if (W > 1180) { await page.hover('[data-mega-trigger]'); await wait(500); await shot('1_mega'); await page.mouse.move(700, 700); await wait(300); }
else { await page.click('[data-menu-open]'); await wait(500); await shot('1_menu'); await page.click('[data-menu-close]'); await wait(400); }

// search
await page.click('[data-search-open]'); await wait(400);
await page.type('[data-search-input]', 'co2 extinguisher', { delay: 20 }); await wait(700); await shot('2_search');
log('search results:', await page.$$eval('.sres', (n) => n.length));
await page.keyboard.press('Escape'); await wait(400);
log('locked after search close:', await page.evaluate(() => document.documentElement.classList.contains('is-locked')));

// product -> add to cart
await page.goto(B + '/products/oil-spill-kit-2', { waitUntil: 'networkidle2' }); await wait(700);
await page.evaluate(() => document.querySelectorAll('input[data-variant]')[1].click()); await wait(200);
log('price after variant:', await page.$eval('[data-price-out]', (n) => n.textContent));
await page.click('[data-qty-step="1"]'); await page.click('[data-add]'); await wait(700); await shot('3_cart');
log('cart count:', await page.$eval('[data-cart-count]', (n) => n.textContent), '| checkout:', await page.$eval('[data-cart-checkout]', (n) => n.href));
await page.click('[data-cart-close]'); await wait(450);
log('locked after cart close:', await page.evaluate(() => document.documentElement.classList.contains('is-locked')));
// quick add from a collection card
await page.goto(B + '/collections/fire-safety-equipment', { waitUntil: 'networkidle2' }); await wait(700);
await page.evaluate(() => document.querySelector('.pc__add[data-add]').click()); await wait(600);
log('cart count after quick add:', await page.$eval('[data-cart-count]', (n) => n.textContent), '| checkout:', await page.$eval('[data-cart-checkout]', (n) => n.href));
await page.click('[data-cart-close]'); await wait(400);
await page.type('[data-filter]', 'foam'); await page.select('[data-sort]', 'low'); await wait(400);
log('filter foam:', await page.$eval('[data-count]', (n) => n.textContent));
await shot('4_filter');
await page.goto(B + '/cart', { waitUntil: 'networkidle2' }); await wait(600); await shot('5_cartpage');

// kit builder full flow
await page.goto(B + '/kit-builder', { waitUntil: 'networkidle2' }); await wait(600);
await page.evaluate(() => document.querySelectorAll('[data-sector]')[1].click()); await wait(150);
await page.evaluate(() => document.querySelector('[data-screen="1"] [data-go]').click()); await wait(500); await shot('6_kit2');
await page.evaluate(() => document.querySelector('[data-kit="rental"]').click()); await wait(150);
await page.evaluate(() => document.querySelector('[data-screen="2"] [data-go="3"]').click()); await wait(500);
log('sections shown:', await page.$$eval('[data-section]:not([hidden])', (n) => n.map((x) => x.dataset.section).join(',')));
await page.evaluate(() => { const s = document.querySelector('[data-section="offshore"]'); s.open = true; s.querySelector('[data-select-all]').click(); const r = document.querySelector('[data-section="rescue"] [data-row] [data-q="1"]'); r.click(); r.click(); s.scrollIntoView({ block: 'start' }); window.scrollBy(0, -120); });
await wait(600); await shot('7_kit3');
log('items selected:', await page.$eval('[data-item-count]', (n) => n.textContent));
await page.evaluate(() => document.querySelector('[data-view-quote]').click()); await wait(500); await shot('8_kit4');
await page.evaluate(() => document.querySelector('[data-screen="4"] [data-go="5"]').click()); await wait(400);
await page.type('[name="Name"]', 'Test Person'); await page.type('[name="Company"]', 'Test Co'); await page.type('[name="Email"]', 'test@example.com'); await page.type('[name="Phone"]', '+44 0000 000000'); await page.type('[name="Delivery Address"]', 'Test site'); await page.type('[name="Postcode"]', 'DD1 1AA');
await shot('9_kit5');
let posted = false; page.on('request', (r) => { if (/formspree/.test(r.url())) posted = true; });
await page.evaluate(() => document.querySelector('[data-quote-form] [type="submit"]').click()); await wait(700); await shot('10_kit6');
log('hidden fields:', JSON.stringify(await page.evaluate(() => ({ sector: document.querySelector('[data-hidden-sector]').value, kit: document.querySelector('[data-hidden-kit]').value, sel: document.querySelector('[data-hidden-selections]').value.slice(0, 160) }))));
log('posted to formspree (should be false in preview):', posted, '| done screen visible:', await page.$eval('[data-screen="6"]', (n) => !n.hidden));
log(errors.length ? 'ERRORS ' + JSON.stringify([...new Set(errors)]) : 'no console errors');
await browser.close();

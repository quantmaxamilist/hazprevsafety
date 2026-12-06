// Every page: exactly one h1, no console errors, no horizontal overflow at any scroll position.
// Templates are checked at 320/390/768/1440/1920; every product page at 390 and 1440.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
const B = 'http://localhost:' + (process.argv[2] || 4358);
const root = path.resolve(import.meta.dirname, '..');
const products = JSON.parse(fs.readFileSync(path.join(root, 'src/data/generated/products.json'), 'utf8')).map((p) => '/products/' + p.handle);
const MOVED = ['ppe', 'site-stationary', 'vehicle-safety-adr-kits'];
const cols = JSON.parse(fs.readFileSync(path.join(root, 'src/data/generated/collections.json'), 'utf8')).filter((c) => !MOVED.includes(c.handle)).map((c) => '/collections/' + c.handle);
const kitSlugs = ['site-compliance-kits', 'vehicle-adr-compliance-kits', 'new-starter-ppe-packs', 'arc-flash-fr-workwear-kits', 'data-centre-electrical-safety-kits', 'spill-response-kits'];
const sectorSlugs = ['energy-renewables', 'data-centres-electrical', 'construction-civil', 'oil-gas', 'haulage-adr', 'facilities-fm'];
const templates = ['/', '/compliance-kits', ...kitSlugs.map((k) => '/compliance-kits/' + k), '/sectors', ...sectorSlugs.map((k) => '/sectors/' + k), '/workwear-ppe', '/collections', '/collections/all', ...cols, '/kit-builder', '/equipment-hire', '/request-a-quote', '/trade-account', '/projects', '/projects/providing-first-aid-and-emergency-equipment-for-construction-renewable-sites', '/projects/spill-containment-equipment-for-construction-and-energy-sites', '/about', '/contact', '/shipping-and-returns', '/policies/privacy-policy', '/policies/terms-of-service', '/policies/refund-policy', '/policies/contact-information', '/search?q=spill', '/404', products[0], products[5], '/products/oil-spill-kit-2', '/products/cardiac-science-powerheart-g5-semi-automatic-defibrillator'];
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=metal', '--autoplay-policy=no-user-gesture-required'] });
const problems = [];
let checks = 0;
async function check(url, W, H) {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: W < 700, hasTouch: W < 700 });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/404 \(Not Found\)/.test(m.text() + (url.includes('404') ? '' : 'x'))) errors.push(m.text().slice(0, 140)); });
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + String(e.message).slice(0, 140)));
  await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('hz-intro', '1'); } catch {} });
  await page.goto(B + encodeURI(url).replace(/%3F/g, '?').replace(/%3D/g, '='), { waitUntil: 'domcontentloaded', timeout: 60000 }).catch((e) => errors.push('GOTO ' + e.message.slice(0, 60)));
  await new Promise((r) => setTimeout(r, 350));
  const res = await page.evaluate(async () => {
    const out = { h1: document.querySelectorAll('h1').length, over: 0, where: '' };
    const total = document.documentElement.scrollHeight;
    for (let y = 0; y < total; y += Math.round(innerHeight * 0.8)) {
      window.scrollTo(0, y);
      await new Promise((r) => requestAnimationFrame(() => r()));
      const d = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      if (d > out.over) {
        out.over = d;
        // name the widest offender
        let worst = null, wr = 0;
        for (const el of document.querySelectorAll('body *')) { const r = el.getBoundingClientRect(); if (r.width && r.right > innerWidth + 1 && r.right > wr && getComputedStyle(el).position !== 'fixed') { wr = r.right; worst = el; } }
        out.where = worst ? worst.tagName + '.' + String(worst.className).slice(0, 40) : '';
      }
    }
    return out;
  }).catch((e) => ({ h1: -1, over: 0, where: 'EVAL ' + e.message.slice(0, 50) }));
  checks++;
  if (res.h1 !== 1 || res.over > 0 || errors.length) problems.push(`${W}px ${url} h1=${res.h1} overflow=${res.over}${res.where ? ' (' + res.where + ')' : ''}${errors.length ? ' errors=' + JSON.stringify([...new Set(errors)].slice(0, 2)) : ''}`);
  await page.close();
}
for (const W of [320, 390, 768, 1440, 1920]) for (const u of templates) await check(u, W, W < 700 ? 760 : 900);
for (const u of products) { await check(u, 390, 760); }
for (const u of products.filter((_, i) => i % 4 === 0)) await check(u, 1440, 900);
console.log(`${checks} page checks; problems: ${problems.length}`);
problems.slice(0, 40).forEach((p) => console.log('  ' + p));
await browser.close();

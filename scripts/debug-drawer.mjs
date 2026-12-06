import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto('http://localhost:4357/workwear-ppe', { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 600));
await page.click('[data-kit-open]');
await new Promise((r) => setTimeout(r, 600));
console.log(await page.evaluate(() => {
  const d = document.querySelector('[data-kit-drawer]');
  const cs = getComputedStyle(d);
  const r = d.getBoundingClientRect();
  return { cls: d.className, transform: cs.transform, vis: cs.visibility, pos: cs.position, z: cs.zIndex, right: cs.right, width: cs.width, rect: [r.x, r.y, r.width, r.height].map(Math.round), parent: d.parentElement.tagName, display: cs.display };
}));
await browser.close();

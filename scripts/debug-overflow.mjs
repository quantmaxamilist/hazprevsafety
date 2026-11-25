import puppeteer from 'puppeteer-core';
const [url, w = '320'] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const page = await browser.newPage();
await page.setViewport({ width: +w, height: 760, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await page.goto('http://localhost:4358' + url, { waitUntil: 'networkidle2' });
const res = await page.evaluate(() => {
  const base = document.documentElement.scrollWidth;
  const culprits = [];
  const walk = (el, depth) => {
    for (const c of el.children) {
      const prev = c.style.display;
      c.style.display = 'none';
      const now = document.documentElement.scrollWidth;
      c.style.display = prev;
      if (now < base) { culprits.push([depth, c.tagName + '.' + String(c.className.baseVal ?? c.className).slice(0, 60), now]); walk(c, depth + 1); }
    }
  };
  walk(document.body, 0);
  return { base, culprits: culprits.slice(-8) };
});
console.log(JSON.stringify(res));
await browser.close();

import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const out = process.argv[2];
const W = +(process.argv[3] || 1440), H = +(process.argv[4] || 900);
const sites = process.argv.slice(5).map(s => { const [name, url] = s.split('='); return { name, url }; });
const HIDE = `#onetrust-consent-sdk,#CybotCookiebotDialog,#CybotCookiebotDialogBodyUnderlay,#usercentrics-root,[id*="cookie" i][class*="banner" i],[class*="cookie-banner" i],[class*="cookieBanner" i],[id*="consent" i][role="dialog"],.cc-window,#cookie-law-info-bar,.cky-consent-container,.cky-overlay,#shopify-pc__banner,[aria-label*="cookie" i][role="dialog"],#truste-consent-track,.osano-cm-window{display:none!important;visibility:hidden!important}`;
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=metal', '--autoplay-policy=no-user-gesture-required', `--window-size=${W},${H}`] });
for (const s of sites) {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: W < 500, hasTouch: W < 500 });
  await page.setUserAgent(W < 500 ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' : 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36');
  try {
    await page.goto(s.url, { waitUntil: 'networkidle2', timeout: 35000 }).catch(e => console.log(s.name, 'goto:', e.message.slice(0, 80)));
    await page.addStyleTag({ content: HIDE }).catch(() => {});
    await new Promise(r => setTimeout(r, 2500));
    const total = await page.evaluate(() => document.documentElement.scrollHeight).catch(() => 0);
    const title = await page.title().catch(() => '');
    console.log(s.name, '|', title.slice(0, 70), '| height', total);
    const shots = Math.min(6, Math.max(1, Math.ceil(total / H)));
    for (let i = 0; i < shots; i++) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(i * (total - H) / Math.max(1, shots - 1))).catch(() => {});
      await new Promise(r => setTimeout(r, 1100));
      await page.screenshot({ path: `${out}/${s.name}_${i}.jpg`, type: 'jpeg', quality: 62 }).catch(e => console.log('shot err', e.message.slice(0, 60)));
    }
  } catch (e) { console.log(s.name, 'ERR', e.message.slice(0, 120)); }
  await page.close().catch(() => {});
}
await browser.close();

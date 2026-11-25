// Screenshot helper for review rounds.
//   node scripts/shot.mjs out.jpg /path 1440 900 [--full] [--wait=800] [--sel=.css] [--y=1200] [--intro] [--dpr=1] [--eval="js"]
import puppeteer from 'puppeteer-core';
const [out, path, w = '1440', h = '900', ...flags] = process.argv.slice(2);
const opt = Object.fromEntries(flags.map((f) => { const [k, ...v] = f.replace(/^--/, '').split('='); return [k, v.length ? v.join('=') : true]; }));
const W = +w, H = +h;
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=metal', '--autoplay-policy=no-user-gesture-required', `--window-size=${W},${H}`] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: +(opt.dpr || 1), isMobile: W < 700, hasTouch: W < 700 });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
page.on('pageerror', (e) => errors.push('PAGEERROR ' + String(e.message).slice(0, 200)));
page.on('requestfailed', (r) => !/\.mp4|favicon/.test(r.url()) && errors.push('REQFAIL ' + r.url().slice(0, 120)));
if (!opt.intro) await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('hz-intro', '1'); } catch {} });
await page.goto('http://localhost:' + (opt.port || 4357) + path, { waitUntil: 'networkidle2', timeout: 60000 }).catch((e) => errors.push('GOTO ' + e.message));
await new Promise((r) => setTimeout(r, +(opt.wait || 900)));
if (opt.full) await page.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('is-in')));
if (opt.sel) await page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: 'start', behavior: 'instant' }), opt.sel);
if (opt.y) await page.evaluate((y) => window.scrollTo({ top: +y, behavior: 'instant' }), opt.y);
if (opt.eval) await page.evaluate(opt.eval);
if (opt.sel || opt.y || opt.eval) await new Promise((r) => setTimeout(r, +(opt.wait2 || 1200)));
await page.screenshot({ path: out, type: out.endsWith('.png') ? 'png' : 'jpeg', ...(out.endsWith('.png') ? {} : { quality: 72 }), fullPage: !!opt.full });
const info = await page.evaluate(() => ({ h1: document.querySelectorAll('h1').length, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, height: document.documentElement.scrollHeight }));
console.log(out.split('/').pop(), JSON.stringify(info), errors.length ? 'ERRORS: ' + JSON.stringify([...new Set(errors)].slice(0, 6)) : 'no errors');
await browser.close();

// Scroll smoothness on the production build with real wheel input: trackpad-like small deltas
// and 100px notches. Records rAF frame times, long tasks, layout shifts and scroll jumps.
import puppeteer from 'puppeteer-core';
const B = 'http://localhost:' + (process.argv[2] || 4358);
const pages = process.argv.slice(3).length ? process.argv.slice(3) : ['/', '/collections/fire-safety-equipment', '/products/oil-spill-kit-2', '/kit-builder', '/hire-and-service', '/projects/providing-first-aid-and-emergency-equipment-for-construction-renewable-sites', '/about'];
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=metal', '--autoplay-policy=no-user-gesture-required', '--window-size=1440,900'] });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (const url of pages) {
  for (const mode of ['trackpad', 'notch']) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('hz-intro', '1'); } catch {} });
    await page.goto(B + url, { waitUntil: 'networkidle2' });
    await wait(1800);
    await page.mouse.move(700, 450);
    await page.evaluate(() => {
      const m = (window.__m = { frames: [], long: 0, cls: 0, clsSrc: [], jumps: 0, lastY: scrollY, run: true });
      let last = performance.now();
      const loop = (t) => { m.frames.push(t - last); last = t; const dy = Math.abs(scrollY - m.lastY); if (dy > 400) m.jumps++; m.lastY = scrollY; if (m.run) requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
      new PerformanceObserver((l) => { m.long += l.getEntries().length; }).observe({ type: 'longtask', buffered: false });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) { m.cls += e.value; for (const s of e.sources || []) m.clsSrc.push((s.node && (s.node.className || s.node.nodeName)) || '?'); } }).observe({ type: 'layout-shift', buffered: false });
    });
    const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const steps = mode === 'trackpad' ? Math.min(420, Math.ceil(total / 26)) : Math.min(110, Math.ceil(total / 100));
    for (let i = 0; i < steps; i++) { await page.mouse.wheel({ deltaY: mode === 'trackpad' ? 26 : 100 }); await wait(mode === 'trackpad' ? 16 : 60); }
    await wait(700);
    const m = await page.evaluate(() => { const m = window.__m; m.run = false; const f = m.frames.slice(5).sort((a, b) => a - b); return { n: f.length, p50: f[Math.floor(f.length * 0.5)], p95: f[Math.floor(f.length * 0.95)], over33: f.filter((x) => x > 33.4).length, max: f[f.length - 1], long: m.long, cls: m.cls, clsSrc: [...new Set(m.clsSrc.map(String))].slice(0, 4), jumps: m.jumps, y: scrollY }; });
    console.log(`${url.slice(0, 44).padEnd(44)} ${mode.padEnd(8)} frames ${String(m.n).padStart(4)}  p50 ${m.p50.toFixed(1)}  p95 ${m.p95.toFixed(1)}  >33ms ${((m.over33 / m.n) * 100).toFixed(2)}%  max ${m.max.toFixed(0)}  longtasks ${m.long}  CLS ${m.cls.toFixed(4)}${m.clsSrc.length ? ' ' + JSON.stringify(m.clsSrc) : ''}  jumps ${m.jumps}`);
    await page.close();
  }
}
await browser.close();

// Checks the built site against the brief's hard rules (§10 "Critical Fixes", §12 "What Not To Build"):
// no "Shop Products"/"Shop Our Range" wording, no public prices, no Marine sector, no stationery,
// no "Coming Soon", no fabricated stats, a meta description on every indexable page, and the
// pages the Phase 1 checklist requires.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..', 'dist');
const files = [];
const walk = (d) => {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) {
      if (f.name !== '_astro' && f.name !== 'media') walk(p);
    } else if (f.name.endsWith('.html')) files.push(p);
  }
};
walk(root);
const text = (h) => h.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#163;|&pound;/g, '£').replace(/\s+/g, ' ');
const rules = [
  ['"Shop" wording', /shop (our range|products|here)/i],
  ['public price', /£\s?\d/],
  ['Marine sector', /marine (industry|& offshore|and offshore)/i],
  ['stationery section', /stationary package|stationery package/i],
  ['Coming Soon', /coming soon/i],
  ['fabricated stats', /1000\+ clients|10\+ years|98% on time/i],
];
const hits = {};
let redirects = 0;
let pages = 0;
const noDesc = [];
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const rel = '/' + path.relative(root, f).replace(/\.html$/, '').replace(/index$/, '');
  if (/http-equiv="refresh"/i.test(html)) {
    redirects++;
    continue;
  }
  pages++;
  const t = text(html);
  for (const [name, re] of rules) {
    // the trade-account form's monthly-spend ranges are not prices
    if (name === 'public price' && rel === '/trade-account') continue;
    const m = t.match(re);
    if (m) (hits[name] ||= []).push(`${rel}: …${t.slice(Math.max(0, m.index - 40), m.index + 40)}…`);
  }
  if (!/name="robots" content="noindex"/.test(html) && !/<meta name="description" content="[^"]{20,}"/.test(html)) noDesc.push(rel);
}
console.log(`${pages} pages checked (${redirects} redirect stubs skipped)`);
for (const [name] of rules) {
  const h = hits[name] || [];
  console.log(`${h.length ? 'FAIL' : 'ok  '} ${name}: ${h.length}`);
  h.slice(0, 5).forEach((x) => console.log('       ' + x));
}
console.log(`${noDesc.length ? 'FAIL' : 'ok  '} meta description on every indexable page: ${noDesc.length} missing ${noDesc.slice(0, 5).join(', ')}`);
const must = ['/', '/compliance-kits', '/compliance-kits/site-compliance-kits', '/compliance-kits/vehicle-adr-compliance-kits', '/compliance-kits/new-starter-ppe-packs', '/compliance-kits/arc-flash-fr-workwear-kits', '/compliance-kits/data-centre-electrical-safety-kits', '/compliance-kits/spill-response-kits', '/sectors/energy-renewables', '/sectors/data-centres-electrical', '/equipment-hire', '/workwear-ppe', '/kit-builder', '/trade-account', '/request-a-quote'];
const missing = must.filter((u) => !fs.existsSync(path.join(root, (u === '/' ? 'index' : u.slice(1)) + '.html')));
console.log(`${missing.length ? 'FAIL' : 'ok  '} Phase 1 pages present: ${must.length - missing.length}/${must.length} ${missing.join(', ')}`);

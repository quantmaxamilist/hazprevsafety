// On-page SEO facts for the old site's captured pages (_src) and the new build (dist), side by side.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const dec = (s) => s.replace(/&ndash;/g, '–').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const text = (h) => h.replace(/<(script|style|svg|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
function facts(html) {
  const main = html.includes('<main') ? html.slice(html.indexOf('<main'), html.indexOf('</main>')) : html;
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  const ld = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => { try { const j = JSON.parse(m[1]); return [].concat(j).map((x) => x['@type']).join('+'); } catch { return 'INVALID'; } });
  return {
    title: dec((html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || ''),
    titles: (html.match(/<title>/g) || []).length,
    desc: dec((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || ''),
    h1: (html.match(/<h1\b/gi) || []).length,
    canonical: /<link rel="canonical"/.test(html),
    og: /property="og:image"/.test(html),
    ld: ld.join(','),
    kb: Math.round(html.length / 1024),
    scripts: (html.match(/<script\b/gi) || []).length,
    extScripts: (html.match(/<script\b[^>]*\bsrc=/gi) || []).length,
    words: text(main).split(' ').length,
    imgs: imgs.length,
    imgNoAlt: imgs.filter((i) => !/\balt=/.test(i)).length,
  };
}
const pairs = [
  ['Home', 'home.html', 'index.html'],
  ['About', 'pages/about-us.html', 'about.html'],
  ['Hire', 'pages/test.html', 'hire-and-service.html'],
  ['Servicing', 'pages/servicing.html', 'hire-and-service.html'],
  ['Contact', 'pages/contact.html', 'contact.html'],
  ['Kit builder', 'pages/hazprev-kit-builder.html', 'kit-builder.html'],
  ['Case study 1', 'blogs/a1.html', 'projects/providing-first-aid-and-emergency-equipment-for-construction-renewable-sites.html'],
  ['Case study 2', 'blogs/a2.html', 'projects/spill-containment-equipment-for-construction-and-energy-sites.html'],
  ['Projects', 'blogs/pcs.html', 'projects.html'],
  ['Returns', 'pages/shipping-and-returns.html', 'shipping-and-returns.html'],
];
const row = (n, f) => `${n.padEnd(14)} h1=${f.h1} titles=${f.titles} desc=${f.desc ? String(f.desc.length).padStart(3) + 'ch' : ' none'} canon=${f.canonical ? 'y' : 'n'} og=${f.og ? 'y' : 'n'} html=${String(f.kb).padStart(3)}KB scripts=${String(f.scripts).padStart(2)}(${f.extScripts} ext) words=${String(f.words).padStart(4)} ld=[${f.ld}] | ${f.title.slice(0, 60)}`;
for (const [n, o, d] of pairs) {
  console.log('OLD ' + row(n, facts(fs.readFileSync(path.join(root, '_src', o), 'utf8'))));
  console.log('NEW ' + row(n, facts(fs.readFileSync(path.join(root, 'dist', d), 'utf8'))));
}
// whole new build
const all = [];
const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (!['_astro', 'media', 'pages', 'blogs'].includes(f.name)) walk(p); } else if (f.name.endsWith('.html')) all.push([path.relative(path.join(root, 'dist'), p), facts(fs.readFileSync(p, 'utf8')), fs.readFileSync(p, 'utf8')]); } };
walk(path.join(root, 'dist'));
const idx = all.filter(([, , h]) => !/name="robots" content="noindex"/.test(h));
const c = (fn) => idx.filter(([, f, h]) => fn(f, h)).length;
console.log(`\nNEW BUILD: ${all.length} pages, ${idx.length} indexable`);
console.log(` one h1: ${c((f) => f.h1 === 1)} | meta description: ${c((f) => !!f.desc)} | canonical: ${c((f) => f.canonical)} | og:image: ${c((f) => f.og)} | Product schema: ${c((f) => f.ld.includes('Product'))} | Article schema: ${c((f) => f.ld.includes('Article'))} | Organization schema: ${c((f) => f.ld.includes('Organization'))}`);
console.log(' no description:', idx.filter(([, f]) => !f.desc).map(([p]) => p).join(', '));
const dl = idx.map(([, f]) => f.desc.length).filter(Boolean).sort((a, b) => a - b);
console.log(` description length: min ${dl[0]}, median ${dl[dl.length >> 1]}, max ${dl[dl.length - 1]}, over 160ch: ${dl.filter((x) => x > 160).length}, under 50ch: ${dl.filter((x) => x < 50).length}`);
const tl = idx.map(([, f]) => f.title.length).sort((a, b) => a - b);
console.log(` title length: median ${tl[tl.length >> 1]}, over 60ch: ${tl.filter((x) => x > 60).length}`);
const descs = new Map(); idx.forEach(([p, f]) => f.desc && descs.set(f.desc, [...(descs.get(f.desc) || []), p]));
const dup = [...descs.values()].filter((v) => v.length > 1);
console.log(` duplicate descriptions: ${dup.reduce((n, v) => n + v.length, 0)} pages in ${dup.length} groups (largest ${Math.max(0, ...dup.map((v) => v.length))})`);
const sm = fs.readFileSync(path.join(root, 'dist', 'sitemap-0.xml'), 'utf8');
console.log(` sitemap URLs: ${(sm.match(/<loc>/g) || []).length}; images without alt attribute: ${all.reduce((n, [, f]) => n + f.imgNoAlt, 0)} of ${all.reduce((n, [, f]) => n + f.imgs, 0)}`);
// product copy quality (same data both sites use)
const ps = JSON.parse(fs.readFileSync(path.join(root, 'src/data/generated/products.json'), 'utf8'));
const bodies = new Map(); ps.forEach((p) => bodies.set(p.summary, (bodies.get(p.summary) || 0) + 1));
const shared = [...bodies.entries()].filter(([, n]) => n > 1);
console.log(`\nPRODUCT COPY (Shopify data, same on both): ${ps.length} products; ${shared.reduce((n, [, k]) => n + k, 0)} share a description with another product (${shared.length} repeated texts, most-used on ${Math.max(...shared.map(([, k]) => k))}); ${ps.filter((p) => p.summary.length < 120).length} under 120 characters; ${ps.filter((p) => !p.images.length).length} without a photo; ${ps.filter((p) => !p.collections.length).length} in no collection`);

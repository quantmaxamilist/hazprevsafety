// Copy integrity: every sentence of the old site's pages must appear in the new build.
// Spelling corrections listed in src/data/site.ts are applied to the old text before comparing.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const dec = (s) => s.replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#39;|&apos;|&rsquo;/g, '’').replace(/&quot;/g, '"').replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
const norm = (s) => dec(s).normalize('NFKC').replace(/[‘’']/g, "'").replace(/[“”]/g, '"').replace(/[‪-‮​]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
const strip = (h) => h.replace(/<(script|style|svg|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<(br|\/p|\/div|\/h\d|\/li|\/tr|\/td|\/th|\/section|\/span|\/a|\/button|\/option|\/label)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ');
const fixes = [['oiur clients', 'our clients'], ['neccesery', 'necessary'], ['competitve', 'competitive'], ['communcation', 'communication'], ['extingusihers', 'extinguishers'], ['proffesional', 'professional'], ['incase of', 'in case of'], ['your safety, is our priority', 'your safety is our priority']];
// the whole new site as one searchable text
let all = '';
const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (!['_astro', 'media', 'fonts', 'pages', 'blogs'].includes(f.name)) walk(p); } else if (f.name.endsWith('.html')) all += ' ' + norm(strip(fs.readFileSync(p, 'utf8'))); } };
walk(path.join(root, 'dist'));
all = all.replace(/\s+/g, ' ');
const sources = { home: 'home.html', about: 'pages/about-us.html', servicing: 'pages/servicing.html', hire: 'pages/test.html', contact: 'pages/contact.html', shipping: 'pages/shipping-and-returns.html', projects: 'pages/projects-and-case-studies.html', stationary: 'pages/site-stationary-packages.html', 'kit builder': 'pages/hazprev-kit-builder.html', 'case study 1': 'blogs/a1.html', 'case study 2': 'blogs/a2.html', 'refund policy': 'policies/refund-policy.html', 'contact info': 'policies/contact-information.html' };
// template chrome, placeholders and controls that are not content
const skip = /^(skip to content|log in|cart|search|item added to your cart|view my cart|check out|continue shopping|choosing a selection|opens in a new window|powered by shopify|payment methods|facebook|instagram|share|link|close share|copy link|back to blog|blog post|give your customers a summary|featured collection|example product title|regular price|sale price|unit price|per|£19\.99 gbp|coming soon|quote \(\d+\)|name|email|phone number|comment|send|\*|1|\/|of|2|[−+0-9 ]+|s m l xl.*|xs s m l.*|uk 4 uk 5.*|[0-9.×x m]+|—|▼|← back|.{0,2})$/i;
let total = 0, hit = 0;
const misses = [];
for (const [name, file] of Object.entries(sources)) {
  const html = fs.readFileSync(path.join(root, '_src', file), 'utf8');
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  const lines = [...new Set(strip(main).split('\n').map((l) => dec(l).replace(/\s+/g, ' ').trim()).filter(Boolean))];
  for (const raw of lines) {
    let l = norm(raw).replace(/^[^\p{L}\p{N}(]+/u, '').replace(/ also in rental$/, '').replace(/ →$| ›$/, '').trim();
    if (skip.test(l) || l.length < 4) continue;
    for (const [a, b] of fixes) l = l.split(a).join(b);
    total++;
    // long lines may be split across elements in the new markup: accept if every sentence is present
    const parts = l.length > 90 ? l.split(/(?<=[.!?:]) /).filter((p) => p.length > 3) : [l];
    if (all.includes(l) || parts.every((p) => all.includes(p.trim()))) hit++;
    else misses.push(`[${name}] ${raw.slice(0, 150)}`);
  }
}
console.log(`copy integrity: ${hit}/${total} old-site lines present in the new build`);
misses.forEach((m) => console.log('  MISS ' + m));

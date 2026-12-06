// Turns the raw captures of the old Shopify site (in _src/) into the JSON the site builds from.
// Nothing here writes copy: it only restructures what the old site already says.
//   node scripts/build-data.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, '_src');
const OUT = path.join(ROOT, 'src', 'data', 'generated');
fs.mkdirSync(OUT, { recursive: true });

const read = (p) => fs.readFileSync(path.join(SRC, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(SRC, p));
const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
const text = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

/* ------------------------------------------------------------------ products */
const COLLECTIONS = [
  // order = the old site's own navigation order
  { handle: 'first-aid-equipment', title: 'First Aid Equipment' },
  { handle: 'spill-containment-equipment', title: 'Spill Containment Equipment' },
  { handle: 'fire-safety-equipment', title: 'Fire Safety Equipment' },
  { handle: 'emergency-response-equipment', title: 'Emergency Equipment', navTitle: 'Emergency Response Equipment' },
  { handle: 'barriers-and-storage', title: 'Workplace Safety' },
  { handle: 'vehicle-safety-adr-kits', title: 'Vehicle Safety and ADR Kits', navTitle: 'Vehicle Safety (ADR) Kits' },
  // these three exist on the old site but hold no products yet
  { handle: 'ppe', title: 'Personal Protective Equipment (PPE)' },
  { handle: 'fall-prevention-equipment', title: 'Fall Prevention Equipment' },
  { handle: 'site-stationary', title: 'Site Stationary' },
];

// Shopify body_html -> a small, safe subset (p, ul/ol/li, strong, em, br, h3/h4)
function cleanHtml(html) {
  if (!html) return '';
  let h = html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(\/?)(b)(\s[^>]*)?>/gi, '<$1strong>')
    .replace(/<(\/?)(i)(\s[^>]*)?>/gi, '<$1em>')
    .replace(/<h[1-2](\s[^>]*)?>/gi, '<h3>')
    .replace(/<\/h[1-2]>/gi, '</h3>')
    .replace(/<h[5-6](\s[^>]*)?>/gi, '<h4>')
    .replace(/<\/h[5-6]>/gi, '</h4>')
    .replace(/<(\/?)(div|section|article|span|font|meta|img|a|table|tbody|thead|tr|td|th|col|colgroup|iframe)(\s[^>]*)?>/gi, (m, c, t) =>
      ['div', 'section', 'article', 'tr'].includes(t.toLowerCase()) && c ? '\n' : ' ',
    )
    .replace(/<(p|ul|ol|li|strong|em|h3|h4|br)\s[^>]*>/gi, '<$1>')
    .replace(/ /g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/<p>\s*<\/p>/gi, '')
    .trim();
  // bare text lines outside block tags become paragraphs
  if (!/^<(p|ul|ol|h3|h4)/i.test(h) && h) h = `<p>${h}</p>`;
  return h;
}

const raw = JSON.parse(read('json/products_1.json')).products;
const membership = new Map(); // handle -> [collection handles]
let haveCollections = true;
for (const c of COLLECTIONS) {
  const f = `json/col_${c.handle}.json`;
  let ok = false;
  if (exists(f)) {
    try {
      const j = JSON.parse(read(f));
      if (Array.isArray(j.products)) {
        ok = true;
        c.order = j.products.map((p) => p.handle);
        for (const p of j.products) membership.set(p.handle, [...(membership.get(p.handle) || []), c.handle]);
      }
    } catch {}
  }
  if (!ok) {
    haveCollections = false;
    c.order = null;
  }
}

const products = raw.map((p) => {
  const variants = p.variants.map((v) => ({
    id: String(v.id),
    title: v.title === 'Default Title' ? '' : v.title,
    price: Number(v.price),
    sku: v.sku || '',
    available: !!v.available,
  }));
  const prices = variants.map((v) => v.price);
  return {
    id: String(p.id),
    handle: p.handle,
    title: p.title.trim(),
    vendor: p.vendor,
    type: p.product_type || '',
    tags: p.tags,
    collections: membership.get(p.handle) || [],
    html: cleanHtml(p.body_html),
    summary: text(p.body_html || '').slice(0, 200),
    images: p.images.map((i) => ({ src: i.src.split('?')[0], w: i.width, h: i.height })),
    variants,
    priceMin: Math.min(...prices),
    priceMax: Math.max(...prices),
    updated: p.updated_at,
  };
});

fs.writeFileSync(path.join(OUT, 'products.json'), JSON.stringify(products));
fs.writeFileSync(
  path.join(OUT, 'collections.json'),
  JSON.stringify(
    COLLECTIONS.map((c) => ({
      handle: c.handle,
      title: c.title,
      navTitle: c.navTitle || c.title,
      products: c.order || [],
    })),
    null,
    1,
  ),
);
console.log(`products: ${products.length}, in a collection: ${products.filter((p) => p.collections.length).length}, collections complete: ${haveCollections}`);

/* --------------------------------------------------------------- kit builder */
{
  const page = read('pages/hazprev-kit-builder.html');
  const main = page.slice(page.indexOf('<main'), page.indexOf('</main>'));
  const sectors = [...main.matchAll(/class="sector-name">([^<]+)</g)].map((m) => decode(m[1]).trim());
  const kits = [...main.matchAll(/<div class="kit-card([^"]*)"(?:[^>]*onclick="selectKit\(this,'([^']+)'\)")?[^>]*>([\s\S]*?)<\/div>\s*(?=<div class="kit-card|<\/div>)/g)].map((m) => ({
    type: m[2] || '',
    disabled: m[1].includes('disabled'),
    name: text((m[3].match(/class="kit-name">([^<]+)/) || [])[1] || ''),
    note: text((m[3].match(/class="coming-soon">([^<]+)/) || [])[1] || ''),
  }));
  const stripEmoji = (s) => s.replace(/^[^\p{L}\p{N}]+/u, '').trim();
  const sections = [];
  const accRe = /<div class="accordion kit-section ([^"]+)" id="acc-([^"]+)">([\s\S]*?)(?=<div class="accordion kit-section |<div class="quote-bar|<!-- QUOTE BAR|<div class="sticky-bar)/g;
  for (const m of main.matchAll(accRe)) {
    const kitTypes = m[1].trim().split(/\s+/);
    const id = m[2];
    const body = m[3];
    const title = stripEmoji(text((body.match(/class="accordion-title">([\s\S]*?)<\/span>/) || [])[1] || ''));
    const groups = [];
    let cur = { heading: '', note: '', rows: [] };
    groups.push(cur);
    const tokRe = /<div class="sub-heading">([\s\S]*?)<\/div>|<div class="(?:info-note|note|section-note|arc-note|rental-note)[^"]*">([\s\S]*?)<\/div>|<div class="product-row([^"]*)"[^>]*>([\s\S]*?)(?=<div class="product-row|<div class="sub-heading|<div class="(?:info-note|note|section-note|arc-note|rental-note)|$)/g;
    for (const t of body.matchAll(tokRe)) {
      if (t[1] !== undefined) {
        cur = { heading: text(t[1]), note: '', rows: [] };
        groups.push(cur);
      } else if (t[2] !== undefined) {
        cur.note = stripEmoji(text(t[2]));
      } else {
        const row = t[4];
        const nameHtml = (row.match(/class="product-name">([\s\S]*?)<\/div>/) || [])[1] || '';
        const rental = /Also in Rental/.test(nameHtml);
        const name = text(nameHtml.replace(/<span[\s\S]*?<\/span>/g, '')).replace(/Also in Rental/g, '').trim();
        const hint = text((row.match(/class="product-hint">([\s\S]*?)<\/div>/) || [])[1] || '');
        const sizes = [...row.matchAll(/<option[^>]*>([^<]*)<\/option>/g)].map((o) => decode(o[1]).trim()).filter(Boolean);
        const selectAll = t[3].includes('select-all') ? (row.match(/selectAll\(this,'([^']+)'\)/) || [])[1] || true : '';
        const groupClass = (row.match(/class="[^"]*\b([a-z]+)-item\b/) || [])[1] || '';
        if (name) cur.rows.push({ name, hint, sizes, rental, selectAll, member: groupClass });
      }
    }
    sections.push({ id, kitTypes, title, groups: groups.filter((g) => g.rows.length || g.note) });
  }
  const formAction = (main.match(/<form id="quote-form" action="([^"]+)"/) || [])[1] || '';
  const fields = [...main.matchAll(/<(?:input|textarea)[^>]*name="([^"]+)"[^>]*>/g)].map((m) => m[1]);
  fs.writeFileSync(path.join(OUT, 'kit-builder.json'), JSON.stringify({ sectors, kits, sections, formAction, fields }, null, 1));
  const rows = sections.reduce((n, s) => n + s.groups.reduce((k, g) => k + g.rows.length, 0), 0);
  console.log(`kit builder: ${sectors.length} sectors, ${kits.length} kit types, ${sections.length} sections, ${rows} rows, fields: ${fields.join(',')}`);
}

/* ------------------------------------------------- search titles + descriptions */
// The store's own <title> and meta description for each product and collection page, captured
// from the live pages by scripts/capture-seo.mjs (the public product feed does not carry them).
// A title is only stored when it genuinely differs from "<product title> – HAZPREV Safety";
// where Shopify had simply cut the same title short, the full title is kept.
if (exists('seo.json')) {
  const live = JSON.parse(read('seo.json'));
  const n = (t) => t.normalize('NFKC').replace(/[‐-―−]/g, '-').replace(/\s+/g, ' ').trim();
  const clean = (t) => decode(t || '').replace(/\s+/g, ' ').trim();
  const out = { products: {}, collections: {} };
  let titles = 0;
  for (const p of products) {
    const l = live['/products/' + p.handle];
    if (!l) continue;
    const entry = {};
    const liveCore = n(l.title).replace(/ - HAZPREV Safety$/, '').replace(/ - HAZPREV$/, '').replace(/ -$/, '');
    if (n(l.title) !== n(p.title + ' – HAZPREV Safety') && !n(p.title).startsWith(liveCore)) {
      entry.title = l.title;
      titles++;
    }
    if (l.desc) entry.desc = clean(l.desc);
    out.products[p.handle] = entry;
  }
  for (const c of COLLECTIONS) {
    const l = live['/collections/' + c.handle];
    if (l?.desc) out.collections[c.handle] = { desc: clean(l.desc) };
  }
  fs.writeFileSync(path.join(OUT, 'seo.json'), JSON.stringify(out));
  console.log(`seo: ${Object.keys(out.products).length} product descriptions, ${titles} custom product titles, ${Object.keys(out.collections).length} collection descriptions`);
}

/* ------------------------------------------------------------------ policies */
{
  const out = {};
  for (const slug of ['privacy-policy', 'terms-of-service', 'refund-policy', 'contact-information']) {
    const page = read(`policies/${slug}.html`);
    const title = decode((page.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '').replace(/\s+/g, ' ').trim();
    let body = (page.match(/<div class="shopify-policy__body">([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>/) || page.match(/<div class="shopify-policy__body">([\s\S]*?)<\/main>/) || [])[1] || '';
    body = body
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
      .replace(/<div class="rte">/gi, '')
      .replace(/<\/?(div|span|font|meta)(\s[^>]*)?>/gi, '')
      .replace(/<(p|ul|ol|li|strong|em|h1|h2|h3|h4|br|b|i|u|table|tr|td|th|tbody|thead)\s[^>]*>/gi, '<$1>')
      .replace(/<h1>/gi, '<h2>')
      .replace(/<\/h1>/gi, '</h2>')
      .replace(/<a\s[^>]*href="([^"]*)"[^>]*>/gi, (m, href) => `<a href="${href}" rel="noopener">`)
      .replace(/ /g, ' ')
      .trim();
    const h1 = text((page.match(/<div class="shopify-policy__title">([\s\S]*?)<\/div>/) || [])[1] || '');
    out[slug] = { slug, title, h1, html: body };
    console.log(`policy ${slug}: ${text(body).length} chars`);
  }
  fs.writeFileSync(path.join(OUT, 'policies.json'), JSON.stringify(out));
}

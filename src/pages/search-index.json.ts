// Small static index for the search overlay and /search page: products (no prices) plus the
// kit, sector and category pages so a search for "ADR" or "data centre" finds the right page.
import { products, categoryLabel } from '../lib/catalog';
import { kits, sectors, categories, workwear } from '../data/brief';
const pages = [
  ...kits.map((k) => ({ t: k.title, u: `/compliance-kits/${k.slug}`, r: 'Compliance Kit', k: `${k.body} ${k.regs.join(' ')}` })),
  ...sectors.map((s) => ({ t: s.name, u: `/sectors/${s.slug}`, r: 'Sector', k: `${s.h1} ${s.line}` })),
  ...categories.map((c) => ({ t: c.title, u: c.href, r: 'Safety Products', k: c.brands.join(' ') })),
  ...workwear.columns.flatMap((c) => c.subs.map((s) => ({ t: s.title, u: `/workwear-ppe#${s.id}`, r: 'Workwear & PPE', k: s.items.join(' ') }))),
  { t: 'Equipment Hire', u: '/equipment-hire', r: 'Hire', k: 'rental combisafe harness lanyard rescue traffic' },
  { t: 'HAZPREV Kit Builder', u: '/kit-builder', r: 'Kit Builder', k: 'compliance kit quote' },
  { t: 'Trade Account', u: '/trade-account', r: 'Trade', k: 'login pricing account apply' },
];
export const GET = () =>
  new Response(
    JSON.stringify([
      ...pages,
      ...products.map((p) => ({
        h: p.handle,
        t: p.title,
        i: p.images[0]?.src || '',
        r: categoryLabel(p),
        k: [...p.tags, p.vendor, ...p.variants.map((v) => v.sku)].join(' '),
      })),
    ]),
    { headers: { 'Content-Type': 'application/json' } },
  );

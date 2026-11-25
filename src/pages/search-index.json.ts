// Small static index for the search overlay and /search page.
import { products, collectionOf, priceLabel } from '../lib/catalog';
export const GET = () =>
  new Response(
    JSON.stringify(
      products.map((p) => ({
        h: p.handle,
        t: p.title,
        p: priceLabel(p),
        i: p.images[0]?.src || '',
        r: collectionOf(p)?.navTitle || '',
        k: [...p.tags, p.vendor, ...p.variants.map((v) => v.sku)].join(' '),
      })),
    ),
    { headers: { 'Content-Type': 'application/json' } },
  );

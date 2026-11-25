import productsJson from '../data/generated/products.json';
import collectionsJson from '../data/generated/collections.json';
import { ranges } from '../data/site';

export interface Variant {
  id: string;
  title: string;
  price: number;
  sku: string;
  available: boolean;
}
export interface Product {
  id: string;
  handle: string;
  title: string;
  vendor: string;
  type: string;
  tags: string[];
  collections: string[];
  html: string;
  summary: string;
  images: { src: string; w: number; h: number }[];
  variants: Variant[];
  priceMin: number;
  priceMax: number;
  updated: string;
}
export interface Collection {
  handle: string;
  title: string;
  navTitle: string;
  products: string[];
}

export const products = productsJson as Product[];
export const collections = collectionsJson as Collection[];
const byHandle = new Map(products.map((p) => [p.handle, p]));

export const getProduct = (handle: string) => byHandle.get(handle);
export const productsIn = (c: Collection) => c.products.map((h) => byHandle.get(h)).filter(Boolean) as Product[];
/** Collections that hold products today, in the old site's nav order. */
export const liveCollections = collections.filter((c) => c.products.length > 0);
export const emptyCollections = collections.filter((c) => c.products.length === 0);
export const collectionOf = (p: Product) => collections.find((c) => p.collections.includes(c.handle));

export const gbp = (n: number) => '£' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const priceLabel = (p: Product) => {
  if (p.priceMax <= 0) return 'Price on request';
  if (p.priceMin !== p.priceMax) return `From ${gbp(p.priceMin)}`;
  return gbp(p.priceMin);
};
/** Products the store lists at £0.00 are sold by enquiry, not through the cart. */
export const isQuoteOnly = (p: Product) => p.priceMax <= 0;

/** Shopify CDN image at a given width (the CDN resizes on the fly). */
export const img = (src: string, width: number) => `${src}?width=${width}`;
export const srcset = (src: string, widths: number[], max: number) =>
  widths
    .filter((w) => w <= Math.max(max, widths[0]))
    .map((w) => `${img(src, w)} ${w}w`)
    .join(', ');

export const rangeLabel = (handle: string) => ranges[handle]?.label || collections.find((c) => c.handle === handle)?.title || '';
export const rangeBlurb = (handle: string) => ranges[handle]?.blurb || '';

/** Short product name for cards: the store's titles often carry a long descriptor after a dash. */
export const shortTitle = (t: string) => {
  const cut = t.split(/\s[–—|]\s/)[0];
  return cut.length >= 12 ? cut : t;
};

/** Standards and specs that appear in the store's own tags, shown as chips. */
const SPEC_TAGS: Record<string, string> = {
  bs8599: 'BS 8599',
  en3: 'EN3',
  adr: 'ADR',
  'adr kit': 'ADR',
  hse: 'HSE',
  compliant: 'Compliant',
  weatherproof: 'Weatherproof',
  sterile: 'Sterile',
  refill: 'Refill',
};
export const specChips = (p: Product) => {
  const out: string[] = [];
  for (const t of p.tags) {
    const k = SPEC_TAGS[t.toLowerCase()];
    if (k && !out.includes(k)) out.push(k);
  }
  return out.slice(0, 3);
};

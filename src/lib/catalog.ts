import productsJson from '../data/generated/products.json';
import collectionsJson from '../data/generated/collections.json';
import seoJson from '../data/generated/seo.json';
import kbJson from '../data/generated/kit-builder.json';
import { ranges } from '../data/site';
import { categories, type Category } from '../data/brief';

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
export interface KbRow {
  name: string;
  hint: string;
  sizes: string[];
  rental: boolean;
  selectAll: string | boolean;
  member: string;
}
export interface KbSection {
  id: string;
  kitTypes: string[];
  title: string;
  groups: { heading: string; note: string; rows: KbRow[] }[];
}

export const products = productsJson as Product[];
export const collections = collectionsJson as Collection[];
export const kb = kbJson as unknown as { sectors: string[]; kits: { type: string; disabled: boolean; name: string; note: string }[]; sections: KbSection[] };
const byHandle = new Map(products.map((p) => [p.handle, p]));

/* ----------------------------------------------------------- categories (brief §9) */
// Every product gets one category: its store collection first; for the 63 products the store
// never put in a collection, a match on its own title and tags.
const RULES: [string, RegExp][] = [
  ['vehicle-safety-adr-kits', /\badr\b|car emergency|car kit|motoring|wheel chock|warning triangle/i],
  ['spill-containment-equipment', /spill|absorb|plant nappy|\bsock\b|granule/i],
  ['fire-safety-equipment', /extinguish|fire|\bco2\b|frost free horn|break glass|transport bracket|j bracket/i],
  ['first-aid-equipment', /first aid|bs ?8599|burn|eyewash|aerokit|surefill|aero/i],
  ['emergency-response-equipment', /emergency|evacuation|survival|preparedness|stretcher|spine|defib|cervical|holdall/i],
];
const ORDER = ['first-aid-equipment', 'spill-containment-equipment', 'fire-safety-equipment', 'emergency-response-equipment', 'barriers-and-storage', 'vehicle-safety-adr-kits', 'ppe', 'fall-prevention-equipment'];
export const categoryOf = (p: Product): string => {
  for (const h of ORDER) if (p.collections.includes(h)) return h;
  const hay = `${p.title} ${p.tags.join(' ')}`;
  for (const [h, re] of RULES) if (re.test(hay)) return h;
  return '';
};
/** Products for a store collection: the store's own order first, then the matched extras. */
export const productsInCategory = (handle: string) => {
  const c = collections.find((x) => x.handle === handle);
  const own = (c?.products || []).map((h) => byHandle.get(h)).filter(Boolean) as Product[];
  const extra = products.filter((p) => !p.collections.length && categoryOf(p) === handle);
  return [...own, ...extra];
};
export const productsIn = (c: Collection) => productsInCategory(c.handle);
export const getProduct = (handle: string) => byHandle.get(handle);
export const collectionOf = (p: Product) => collections.find((c) => c.handle === categoryOf(p));
export const liveCollections = collections.filter((c) => productsInCategory(c.handle).length > 0);
export const withPhotos = (list: Product[]) => list.filter((p) => p.images.length && p.images[0].w >= 400);

/** The brief's category a product belongs to (for labels and breadcrumbs). */
export const briefCategoryOf = (p: Product): Category | undefined => {
  const h = categoryOf(p);
  if (h === 'emergency-response-equipment') return categories.find((c) => c.id === 'fire');
  return categories.find((c) => c.collection === h);
};
export const categoryLabel = (p: Product) => {
  const h = categoryOf(p);
  if (h === 'vehicle-safety-adr-kits') return 'Vehicle & ADR Kits';
  if (h === 'emergency-response-equipment') return 'Emergency Response';
  return briefCategoryOf(p)?.title || 'Safety Products';
};

/* -------------------------------------------------------------------- Kit Builder */
const kbRows = new Map<string, KbRow & { section: string }>();
for (const s of kb.sections) for (const g of s.groups) for (const r of g.rows) if (!kbRows.has(r.name)) kbRows.set(r.name, { ...r, section: s.id });
/** Look up Kit Builder items by exact name; a missing name fails the build instead of vanishing. */
export const kbItems = (names: string[]) =>
  names.map((n) => {
    const r = kbRows.get(n);
    if (!r) throw new Error(`Kit Builder item not found: "${n}"`);
    return r;
  });
export const kbSection = (id: string) => {
  const s = kb.sections.find((x) => x.id === id);
  if (!s) throw new Error(`Kit Builder section not found: ${id}`);
  return s;
};

/* --------------------------------------------------------------------- display */
export const img = (src: string, width: number) => `${src}?width=${width}`;
export const srcset = (src: string, widths: number[], max: number) =>
  widths
    .filter((w) => w <= Math.max(max, widths[0]))
    .map((w) => `${img(src, w)} ${w}w`)
    .join(', ');

export const rangeLabel = (handle: string) => ranges[handle]?.label || collections.find((c) => c.handle === handle)?.title || '';
const seo = seoJson as { products: Record<string, { title?: string; desc?: string }>; collections: Record<string, { desc?: string }> };
/** The store's own search title/description for a product page (see scripts/capture-seo.mjs). */
export const productSeo = (handle: string) => seo.products[handle] || {};
export const collectionSeo = (handle: string) => seo.collections[handle] || {};
/** A range's intro: the old home/stationary-page blurb, else the collection's own description
 *  (skipped when Shopify cut it off at its 320-character limit). */
export const rangeBlurb = (handle: string) => {
  const own = ranges[handle]?.blurb;
  if (own) return own;
  const d = seo.collections[handle]?.desc || '';
  return d.length < 320 ? d : '';
};

/** Short product name for cards: the store's titles often carry a long descriptor after a dash. */
export const shortTitle = (t: string) => {
  const cut = t.split(/\s[–—|]\s/)[0];
  return cut.length >= 12 ? cut : t;
};

/** Standards that appear in the store's own titles and tags, shown as compliance badges. */
const BADGES: [RegExp, string][] = [
  [/bs ?8599/i, 'BS 8599-1'],
  [/\b(bs )?en ?3\b/i, 'BS EN3'],
  [/\badr\b/i, 'ADR'],
  [/\bhse\b/i, 'HSE compliant'],
  [/\bce\b/i, 'CE marked'],
  [/kitemark/i, 'Kitemarked'],
  [/en ?361/i, 'EN 361'],
  [/en ?471|en ?iso ?20471/i, 'EN ISO 20471'],
];
export const complianceBadges = (p: Product) => {
  const hay = `${p.title} ${p.tags.join(' ')}`;
  const out: string[] = [];
  for (const [re, label] of BADGES) if (re.test(hay) && !out.includes(label)) out.push(label);
  return out.slice(0, 4);
};
export const specChips = complianceBadges;

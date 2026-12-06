import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Every URL on the old Shopify site that changes address. /products/*, most /collections/* and
// /policies/* keep their exact old URLs, so they need no redirect. Mirrored in vercel.json,
// public/_redirects and REDIRECTS.md.
const oldUrls = {
  '/pages/contact': '/contact',
  '/pages/contact_us': '/contact',
  '/pages/about-us': '/about',
  // brief §10: the hire page moves from /pages/test to /equipment-hire
  '/pages/test': '/equipment-hire',
  '/pages/servicing': '/equipment-hire',
  '/hire-and-service': '/equipment-hire',
  '/pages/shipping-and-returns': '/shipping-and-returns',
  '/pages/safety-products': '/collections',
  // brief §10, §12: stationery removed from the site
  '/pages/site-stationary-packages': '/compliance-kits',
  '/site-stationary-packages': '/compliance-kits',
  '/collections/site-stationary': '/compliance-kits',
  '/pages/hazprev-kit-builder': '/kit-builder',
  '/pages/request-for-quote': '/request-a-quote',
  '/pages/quotes-history': '/request-a-quote',
  '/collections/ppe': '/workwear-ppe',
  '/collections/vehicle-safety-adr-kits': '/compliance-kits/vehicle-adr-compliance-kits',
  // no public pricing, so no cart: the visitor's kit goes to the Kit Builder's quote step
  '/cart': '/kit-builder',
  '/pages/projects-and-case-studies': '/projects',
  '/blogs/news': '/projects',
  '/blogs/projects-and-case-studies': '/projects',
  '/blogs/projects-and-case-studies/providing-first-aid-and-emergency-equipment-for-construction-renewable-sites':
    '/projects/providing-first-aid-and-emergency-equipment-for-construction-renewable-sites',
  '/blogs/projects-and-case-studies/spill-containment-equipment-for-construction-and-energy-sites':
    '/projects/spill-containment-equipment-for-construction-and-energy-sites',
};

export default defineConfig({
  site: 'https://www.hazprevsafety.com',
  trailingSlash: 'ignore',
  build: { format: 'file' },
  scopedStyleStrategy: 'class',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  redirects: oldUrls,
  server: { port: 4357 },
  devToolbar: { enabled: false },
  integrations: [sitemap({ filter: (p) => !/\/(404|search|pages\/|blogs\/|cart|hire-and-service|site-stationary|collections\/(ppe|site-stationary|vehicle-safety-adr-kits))(\/|$)/.test(new URL(p).pathname) })],
  vite: { build: { cssMinify: true } },
});

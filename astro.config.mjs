import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Every URL on the old Shopify site that changes address. /products/*, /collections/* and
// /policies/* keep their exact old URLs, so they need no redirect. Mirrored in vercel.json,
// public/_redirects and REDIRECTS.md.
const oldUrls = {
  '/pages/contact': '/contact',
  '/pages/contact_us': '/contact',
  '/pages/about-us': '/about',
  '/pages/servicing': '/hire-and-service',
  '/pages/test': '/hire-and-service',
  '/pages/shipping-and-returns': '/shipping-and-returns',
  '/pages/safety-products': '/collections',
  '/pages/projects-and-case-studies': '/projects',
  '/pages/site-stationary-packages': '/site-stationary-packages',
  '/pages/hazprev-kit-builder': '/kit-builder',
  '/pages/request-for-quote': '/kit-builder',
  '/pages/quotes-history': '/kit-builder',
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
  integrations: [sitemap({ filter: (p) => !/\/(404|cart|search|pages\/|blogs\/)/.test(p) })],
  vite: { build: { cssMinify: true } },
});

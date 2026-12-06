# Old → new URLs

The old site is a Shopify store. To keep its search rankings:

**Unchanged (no redirect needed)** — these keep exactly the same address:

- `/`
- `/products/<handle>` — all 221 product pages
- `/collections`, `/collections/all` and these collections: first-aid-equipment, spill-containment-equipment,
  fire-safety-equipment, emergency-response-equipment, barriers-and-storage, fall-prevention-equipment
- `/policies/privacy-policy`, `/policies/terms-of-service`, `/policies/refund-policy`, `/policies/contact-information`
- `/search`

**Redirected (301)** — set in `vercel.json` (Vercel), `public/_redirects` (Netlify / Cloudflare Pages) and as
meta-refresh pages via `astro.config.mjs` (any other host):

| Old URL | New URL |
| --- | --- |
| `/pages/contact` | `/contact` |
| `/pages/contact_us` | `/contact` |
| `/pages/about-us` | `/about` |
| `/pages/test` | `/equipment-hire` |
| `/pages/servicing` | `/equipment-hire` |
| `/hire-and-service` | `/equipment-hire` |
| `/pages/shipping-and-returns` | `/shipping-and-returns` |
| `/pages/safety-products` | `/collections` |
| `/pages/site-stationary-packages` | `/compliance-kits` |
| `/site-stationary-packages` | `/compliance-kits` |
| `/collections/site-stationary` | `/compliance-kits` |
| `/pages/hazprev-kit-builder` | `/kit-builder` |
| `/pages/request-for-quote` | `/request-a-quote` |
| `/pages/quotes-history` | `/request-a-quote` |
| `/collections/ppe` | `/workwear-ppe` |
| `/collections/vehicle-safety-adr-kits` | `/compliance-kits/vehicle-adr-compliance-kits` |
| `/cart` | `/kit-builder` |
| `/pages/projects-and-case-studies` | `/projects` |
| `/blogs/news` | `/projects` |
| `/blogs/projects-and-case-studies` | `/projects` |
| `/blogs/projects-and-case-studies/providing-first-aid-and-emergency-equipment-for-construction-renewable-sites` | `/projects/providing-first-aid-and-emergency-equipment-for-construction-renewable-sites` |
| `/blogs/projects-and-case-studies/spill-containment-equipment-for-construction-and-energy-sites` | `/projects/spill-containment-equipment-for-construction-and-energy-sites` |

Notes

- `/pages/test` was the old "Hire and Service" page (its title was "HIRE"); the brief moves it to `/equipment-hire`.
- Stationery is removed from the site (brief §10, §12), so its pages go to the Compliance Kits page.
- `/collections/ppe` was an empty Shopify collection; PPE now lives on `/workwear-ppe`.
- `/cart`: the site shows no prices, so there is no cart; visitors' kits go to the Kit Builder's quote step.
- `/pages/request-for-quote` and `/pages/quotes-history` belonged to the Shopify quote app; quotes now go through `/request-a-quote`.
- Shopify account pages (`/account`, `/customer_authentication/...`) stay on the Shopify store; Trade Login links there.

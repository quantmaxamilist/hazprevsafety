# Old → new URLs

The old site is a Shopify store. To keep its search rankings:

**Unchanged (no redirect needed)** — these keep exactly the same address:

- `/`
- `/products/<handle>` — all 221 product pages
- `/collections/<handle>` — all 9 collections, plus `/collections/all`
- `/policies/privacy-policy`, `/policies/terms-of-service`, `/policies/refund-policy`, `/policies/contact-information`
- `/cart`, `/search`

**Redirected (301)** — set in `vercel.json` (Vercel), `public/_redirects` (Netlify / Cloudflare Pages) and as
meta-refresh pages via `astro.config.mjs` (any other host):

| Old URL | New URL |
| --- | --- |
| `/pages/contact` | `/contact` |
| `/pages/contact_us` | `/contact` |
| `/pages/about-us` | `/about` |
| `/pages/servicing` | `/hire-and-service` |
| `/pages/test` | `/hire-and-service` |
| `/pages/shipping-and-returns` | `/shipping-and-returns` |
| `/pages/safety-products` | `/collections` |
| `/pages/projects-and-case-studies` | `/projects` |
| `/pages/site-stationary-packages` | `/site-stationary-packages` |
| `/pages/hazprev-kit-builder` | `/kit-builder` |
| `/pages/request-for-quote` | `/kit-builder` |
| `/pages/quotes-history` | `/kit-builder` |
| `/blogs/news` | `/projects` |
| `/blogs/projects-and-case-studies` | `/projects` |
| `/blogs/projects-and-case-studies/providing-first-aid-and-emergency-equipment-for-construction-renewable-sites` | `/projects/providing-first-aid-and-emergency-equipment-for-construction-renewable-sites` |
| `/blogs/projects-and-case-studies/spill-containment-equipment-for-construction-and-energy-sites` | `/projects/spill-containment-equipment-for-construction-and-energy-sites` |

Notes

- `/pages/test` was the old "Hire and Service" page (its title was "HIRE"); `/pages/servicing` is merged into the same new page.
- `/pages/request-for-quote` and `/pages/quotes-history` belonged to a Shopify quote app and had no content of their own.
- `/blogs/news` was empty.
- Shopify account pages (`/account`, `/customer_authentication/...`) and `/checkout` stay on the Shopify store.

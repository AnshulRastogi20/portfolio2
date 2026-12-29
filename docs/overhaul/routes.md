# sightofanshul.com overhaul: every route and what happens to it

Audited 24 Dec 2026 against `src/lib/routes.ts` and the live site. No URL is lost: a page is redesigned, kept, or redirected.

## Existing routes (26)

| Route | Decision | Goes to | Why |
|---|---|---|---|
| `/` | Redesign | - | Introduces him, what he runs, everything on sale |
| `/about` | Redesign | - | The full journey, values and ventures |
| `/skills` | Redesign | - | Kept as its own page: every project write-up |
| `/services` | Redesign | - | Kept as its own page: the six client systems, as a record |
| `/achievements` | Redesign | - | Kept as its own page: awards and certificates with their pictures |
| `/now` | Redesign | - | Kept, brought up to date, with what it said before |
| `/uses` | Redirect (was already) | `/about` | - |
| `/shop` | Replace | `/products` | Said "nothing on this page is for sale" |
| `/shop/socioverse` | Redirect | `/work#socioverse` | Old prices and "nobody pays for it yet" |
| `/shop/:slug` (5 others) | Redirect | `/services` | Their write-ups are kept there |
| `/courses` | Redesign | - | The free AI Sight course |
| `/courses/:slug` | Redirect (was already) | `/courses` | - |
| `/coaching` | Redesign | - | The Rs 799 session is still sold on sightofai.space |
| `/blog` | Redesign | - | All 4 posts kept |
| `/blog/:slug` | Redesign | - | Same slugs, same text |
| `/reviews` | Redesign | - | All 6 reviews, word for word from the database |
| `/reviews/:id` | Redesign | - | Database ids and old name slugs both keep working |
| `/newsletter` | Redesign | - | Signup kept |
| `/contact` | Redesign | - | Form and its table kept |
| `/resume` | Redesign | - | A page with "Save as PDF". The old PDF had false claims, so `/resume.pdf` goes here |
| `/careers` | Redesign | - | The three old roles word for word, marked closed; links to the open ones |
| `/privacy` | Redesign | - | Text follows docs/tracking |
| `/workbook` | Redesign, no pitch | - | Consent flow, wording and checkout unchanged |
| `/unsubscribe` | Redesign, no pitch | - | - |
| `/admin/login`, `/admin` | Keep | - | Owner's dashboard, not public |
| anything else | Redesign the 404 | - | - |

Terms, refund policy and delivery (`/terms`, `/refund-policy`, `/delivery`; `/shipping` goes to delivery) came from job ff35405b: their text is unchanged, only the design is new.

What happened to every line of the old pages: `docs/overhaul/content-check.md`.

## New routes

| Route | Offer | Price |
|---|---|---|
| `/products` | Everything on sale, and everything free | - |
| `/one-chat` | Run Your Company From One Chat | Free since 28 Dec 2026 |
| `/ai-product` | Build an AI Product Strangers Pay For | $25 |
| `/reel-factory` | The Reel Factory | $19 |
| `/comment-to-customer` | Comment to Customer | $15 |
| `/zero-to-50` | Zero to 50 Clicks a Day (added 25 Dec 2026) | $19 |
| `/ads-with-claude` | What Is Wrong With My Ads? (added 25 Dec 2026 as How I Run My Ads With Claude, $25; new kit, name and price 28 Dec) | $99 |
| `/business-pack` | The All-in-One Business Pack (added 25 Dec 2026) | $79, was $59 with four products |
| `/live-call` | First Job Call (named "Live setup call" until 25 Dec 2026; the id and address stay `live-call`) | $99 |
| `/work` | What he runs and has built | - |

SIGHT links to `https://www.upnrunning.in/sight`.

## Sitemap

The build writes it ([../seo.md](../seo.md)): every public page above, each blog post and each review, without `/admin`, `/unsubscribe` or any redirect.

## Facts that override the brief

- **Refund: 24 hours from payment, and access ends.** The owner decided this on 24 Dec 2026 for all four products. It replaces the 30 days in the brief.
- **The $99 call has its own refund rule** (owner, 24 Dec 2026): full refund if the setup is not working by the end of the call or the free follow-up, or if cancelled at least 24 hours before; none for a no-show.
- **Rupee prices for India** (his price set B): ai-product Rs 2,299, reel-factory Rs 1,699, comment-to-customer Rs 1,399, zero-to-50 Rs 1,699, ads-with-claude Rs 8,999, live call Rs 8,999, GST inside. They go on the pages with the checkout.
- **Refund and terms pages** come from job ff35405b. Link to them, do not rewrite them.
- **There is no One Chat film.** It was stopped on 28 Dec 2026; no page may promise it.
- **No checkout works yet.** Until `checkoutUrl` is filled in `src/lib/productsForSale.ts`, a page shows the price and a form to be told when it opens.

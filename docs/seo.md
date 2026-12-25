# Search

Socioverse's search methods, applied here (owner, 25 December 2026). Every page is a finished file: search engines, AI crawlers and link previews read all of it without running the site, and React then takes over the same page.

## How a page gets into search

1. `src/lib/pages.ts` holds its title and description, `src/lib/routes.ts` its route. The page itself is the React page. There is no second copy of the text.
2. `vite build` reads the blog posts and the reviews from the database (`scripts/pull-content.mjs`, kept in `src/content`), draws every page into its own file with head and schema (`scripts/prerender.mjs`, `src/seo/head.ts`), and writes `sitemap.xml`, `llms.txt` and `404.html`.
3. `scripts/audit-pages.mjs` reads the files as a crawler would. Any fault stops the build, except in the words of a post or a review: those are printed as notes, so an edit in /admin can never hold up a fix to the site.

Things to know:

- **A new address needs a line in `pages.ts`.** Without one it has no file, and an address without a file answers 404.
- **A post or a review added in /admin opens for readers at once, but its own address answers 404 to search engines and link previews until the next deploy.** Deploy after publishing. One taken down disappears for readers at once, and from its file at the next deploy.
- **A page may not use `window` or `localStorage` while it is drawn**, only in effects and clicks. The build fails on it.
- **Nothing around the whole site may change state on load.** React then throws the finished page away and draws it again. That is why sign-in wraps only /admin.
- **Prices and "can it be bought" in the schema come from `productsForSale.ts`.** They change with the checkout, by themselves.

## After a deploy

```
node scripts/verify-live.mjs            # or with the address of a preview or of the Worker
node scripts/indexnow.mjs /about ...    # the pages that changed; --all only when all did
```

## Socioverse's methods here

| Method | Here | Why |
|---|---|---|
| Whole page text without JavaScript | Applied | Every page was an empty box before. Socioverse writes a second text for crawlers; here the real page is drawn, so the two cannot differ |
| Own title, description, address, share tags | Was there, now checked | |
| Schema per page | Applied | Person, WebSite, Product, Service, Course, BlogPosting, ProfilePage, FAQPage, BreadcrumbList |
| Real 404s, no soft 404s | Applied | Any address answered 200 with the front page |
| Sitemap with real dates | Applied | Dates on posts only: they are the only true ones |
| Build checks | Applied | Titles, descriptions, main headings, schema, orphans, dead and forwarding links, sitemap, thin pages. Tested one fault at a time in `whole-pages.test.ts` |
| Check of the live site after a deploy | Applied | `scripts/verify-live.mjs` |
| IndexNow | Applied | `scripts/indexnow.mjs` |
| Answer first, then a reason to click | Applied | 11 pages, `src/lib/answers.ts` |
| A build that cannot lose posts | Applied | Socioverse once shipped 13 posts as copies of its front page |
| llms.txt | Applied | Costs nothing; Google does not use it |
| One main heading per page | Was there, now checked | |
| Free tools | Not built. A sample (what can you pay for one customer) was shown to the owner on 25 December 2026, in Sight job e18f4c34. It is not in this repo until he says yes | They earned Socioverse's clicks |
| Search Console | Open: left for now by the owner, 25 December 2026. Sight cannot see the site there | Below |
| Glossary, compare, alternative and industry pages | Skipped | They earned almost nothing there, and he has nothing to compare |
| Minimum of 15 links on every page | Skipped | The footer links every page, and /workbook must stay free of links that sell |
| Preferred Sources button | Skipped | It is for news readers, not a ranking factor, and one more button on his pages |
| Editing posts into search without a deploy (Socioverse's `blog-live`) | Skipped | Four posts so far. Worth it when he publishes weekly |
| Ratings in schema | Never | Nobody has reviewed a product |

## What he can win

Searches a month, SE Ranking, 25 December 2026. Difficulty is out of 100.

| Search | US | India | Difficulty | Page |
|---|---|---|---|---|
| how to win a hackathon | 140 | 260 | 6 to 10 | `/blog/hackathon-journey` |
| anshul rastogi | 20 | none measured | 7 | `/about` |
| my startup failed | 10 | not checked | 7 | `/blog/first-product-failure` |
| instagram dm sales script | 10 | not checked | 6 | `/comment-to-customer` |
| free ai course for beginners | 70 | 110 | 53 to 90 | `/courses`: out of reach for now |

On that day Google showed `anshulrastogi.com`, the same site under a second name, 6th and 8th for "anshul rastogi" in the US, and this site not at all on the first page. Since that day the second name redirects to `www.sightofanshul.com` ([hosting.md](hosting.md#domains)).

Judge it on Search Console after 28 days. If a page's answer has cost it clicks, take the answer out: Socioverse's profile-visits page fell from 0.82% to 0.39% in a week when its answer said everything.

## Search Console

State on 25 December 2026: Google's verification code is in Cloudflare DNS (a TXT record on `sightofanshul.com`; keep it). The owner reported the steps below done, but Google still refused Sight's reader, so whether the site is verified and the sitemap submitted is not confirmed. He then chose to leave it for now.

To finish, in Search Console with `sightofanshul.com` open:

1. Settings > Users and permissions: the owner's account is listed as an owner, and Sight's reader (the same address as on `socioverse.io`) is added with Full permission.
2. Sitemaps: `https://www.sightofanshul.com/sitemap.xml` is submitted. Sight's Google key only reads, so it cannot submit it.

It is finished when Sight's reader lists `sc-domain:sightofanshul.com` and its sitemap.

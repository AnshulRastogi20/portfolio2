# Checkout and delivery

Razorpay (the Up N Running account) on this site, for eight products. The owner decided the first ones on 24 December 2026, and the pack, the search guide and the ads guide on 25 December. **One Chat is free since 28 December 2026** ([one-chat-free.md](one-chat-free.md)) and its film was stopped, so it is not in the catalogue, in a total or in an upgrade. Buyers see `live-call` as **First Job Call** (25 December); the id stays. **On sale since the owner's word of 28 December 2026:** `ai-product`, `reel-factory`, `comment-to-customer`, `zero-to-50` and `live-call`. `ads-with-claude` opened after them, with its own change, once test orders at $99 and Rs 8,999 had passed on 29 December. **Closed:** `business-pack`, and with it its upgrade. Pages say "Not on sale yet" under the price of a closed one.

| Id | Dollars | Rupees, GST inside |
|---|---|---|
| `ai-product` | 25 | 2,299 |
| `reel-factory` | 19 | 1,699 |
| `comment-to-customer` | 15 | 1,399 |
| `zero-to-50` | 19 | 1,699 |
| `ads-with-claude` (What Is Wrong With My Ads?) | 99 | 8,999 |
| `business-pack` | 79 | 7,199 |
| `live-call` | 99 | 8,999 |
| `ads-call` (First Ads Call) | 99 | 8,999 |

The dollar price of `zero-to-50` came with the brief for its page (25 December 2026). **`ads-with-claude`** was a $25 guide until 28 December 2026: the owner then wanted "at least [a] 99 dollar product as the first purchase", approved the kit's sample and its name. The id and the address stay. Sight set both rupee prices to match his other products at the same dollar price; the owner did not pick those one by one.

**The pack** (The All-in-One Business Pack) is the five downloads, the free One Chat folder and the guide The Missing Pieces, in one zip, at $79 and Rs 7,199. The owner set that price on 25 December 2026 as about 35% off, when One Chat was still sold. With the $99 kit the five cost $177 and Rs 16,095, so the pack costs less than the kit alone. **He must set the pack's price again before it goes on sale.** The saving on its page is worked out from the single prices (`src/lib/catalog.ts`) and shows only while the pack is on sale.

**The First Ads Call** (`ads-call`, page `/ads-call`): the owner, 30 December 2026, asked if buyers of the ads kit should be offered an ads call instead of the First Job Call: "Yes, make it an ads call". One hour, one to one: the kit's own first hour, done together, ending with one thing to change next or a date to look again. Price, length, follow-up, refund and SIGHT credit are those of the First Job Call. It comes with no files, the kit is needed, and it is only offered to the kit's buyers (order page and day-6 email), so it stands in no list of products. Its booking, `first-ads-call` in his Socioverse store, is free there and unlisted, with the hours of `live-setup-call`: **change the hours of both together.** Socioverse takes an hour that any of his bookings holds off all of them; two buyers pressing Book in the same second on the two calls is the one gap, until Sight job 274fab9b closes it. Everything that asks "is this a call" uses `isCall` (`src/lib/productsForSale.ts`), `CALLS` (`server/pay/catalogue.js`) and the CRM's `isCall`, never one id. The page's file is `KitCall.tsx`, because ad blockers hide files named after ads.

## The reviewed files

Reviewed page by page; this list is the final review of 27 December 2026. The files of the first five products went into the bucket on 28 December and the ads kit's on 29 December, checked against this list; the pack is not there. Upload each new file as it is, under its own name, at the path in `server/pay/catalogue.js`, and compare the checksum first. **If it differs, stop:** look for a newer review, compare the file with its product page by hand, then update this table. The tests hold only the names and the wording on the pages. They never see a product file, so they cannot notice a new version.

| Product | File | Holds | sha256 starts with |
|---|---|---|---|
| `live-call` | `one-chat.zip` | The setup folder, the same file that is free on `/one-chat` | `7b23c91426e9a71a` |
| `ai-product` | `Build-an-AI-Product-pack.zip` | The guide (47 pages), the long version (44), START-HERE, the five files, a filled-in example of them, the source table, the Claude Code prompt | `68c29d85602c5979` |
| `reel-factory` | `Reel-Factory.pdf` | The guide (32 pages) | `4202a71e6d60d30f` |
| `reel-factory` | `reel-factory.zip` | The kit, with two example scripts and the Claude Code prompt | `056687fbe1793d39` |
| `comment-to-customer` | `Comment-to-Customer-pack.zip` | The guide (52 pages), the long version (40), START-HERE, the rewrite prompt, the ten flows, the source table, two test records, the launch checklist, the weekly sheet, the Claude Code prompt | `82d2a502a23993c0` |
| `zero-to-50` | `Zero-to-50-Clicks-a-Day-pack.zip` | The guide (42 pages), the source table, the six files, the Claude Code prompt | `e21ee0a28e537702` |
| `ads-with-claude` | `What-Is-Wrong-With-My-Ads-kit.zip` | 42 files: START-HERE, the money sheet, the check rules and prompt, six repair sheets, the stop and change log, the rule book (10 pages), the guide (98), four practice shops, the files for connecting Claude. The version of 29 December, with the corrected check rules, not an earlier one | `48978aefb9185435` |
| `business-pack` | `the-whole-business-pack.zip` | Must be rebuilt: it holds the old copies, and its guide still counts six products and names the One Chat film. The Missing Pieces inside it is reviewed: the guide (41 pages), the long version (42), five files, a filled-in example, the Claude Code prompt | none yet |

**`ads-with-claude` went on sale with a change of its own**, after test orders at the new price: alone in dollars and rupees, and with `zero-to-50` in dollars. The owner, 29 December 2026, asked if a business owner must try the kit first: "No, open it without a trial". So never write that somebody outside has used it. What is not tested stands on the page ("Is every part tested?"), on page 98 of the guide and in `CONTENTS.md`: change the three together. A changed zip goes to a new folder (`v4`; `v2` is a draft nobody was sold) with its checksum in the table above.

**Two reels on `/reel-factory`, the newer first.** The owner, 27 December 2026: "Don't remove the old reel, just add this new one as the first preview and keep those both. That one also is good and it also shows the range of editing pack." This replaces his no of 25 December to the Up N Running reel. `reel-factory-booking.mp4` is the kit's own example, `reel-factory-full.mp4` the Up N Running one. The silent preview at the top of the page and on the homepage, `reel-factory-both.mp4`, plays the two in that order.

## The pack for buyers of single products (`pack-upgrade`)

The owner, 26 December 2026: whoever bought any of the single products (five since One Chat is free) is offered the pack right after paying, and pays only the rest. **On sale exactly while `business-pack` is**; it has no switch of its own.

- **Price:** the pack's price less the list prices of the products they own, in the currency of the order whose link they hold. A $15 product gives $64, $19 gives $60, $25 gives $54, a $19 and a $25 one $35, the $99 kit the floor. In India Rs 5,800, 5,500, 4,900 and 3,201. Never under **$15 / Rs 1,399** (`UPGRADE_FLOOR`), because the guide comes only in the pack. Sight set that floor and the owner has not confirmed it yet: ask before the pack goes on sale. With it, somebody who owns more than $64 of products pays a little over the pack's price in all. Nothing is typed: `upgradeMinor` in `server/pay/catalogue.js` works it out, and the CRM accepts exactly the prices the same list can give. Change prices and floor in both repos together.
- **What counts:** `server/pay/upgrade.js` asks the CRM (`soa_upgrade_basis`, below) for the buyer's other purchases under the payment's email address, then asks Razorpay whether each is still paid. Each product counts once. **Other purchases count only when the page was opened from the buyer's email.** That link has a second key, `m` (hex HMAC-SHA256 of `soa-mail|<product>|<payment id>` under the Razorpay key secret), which the page after paying does not have. Nobody checks the address typed at payment, so without `m` a stranger could learn or use up another buyer's purchases. Right after paying, or without an address, only the order in the link counts, and the offer says how to get the rest off. So a buyer who owns a pack and buys a single product sees an offer there until they open the email. The page says how many products count, never which.
- **No offer** for a buyer who holds a pack, for a pack, call or upgrade order, for a purchase an earlier upgrade counted (also a refunded upgrade), or while the CRM or Razorpay does not answer. The files show first and never wait for it.
- **Once per purchase:** all orders of one upgrade have the receipt `soa-up-<oldest payment it counts>`. A paid one ends the offer at once, and an open one is used again, so two windows normally share one order. They get two when they count other purchases or answered differently about tracking. If both are paid, the CRM opens the incident "A pack upgrade was paid twice" and names the one to refund.
- **The order** carries the note `offer: soa-pack-upgrade` and `upgrade_of: reel-factory:pay_x,zero-to-50:pay_y`. `verify` works the price out again from that note.
- **The checkout** is `/buy/pack-upgrade`. The order link reaches it through the browser's storage, never through the address, which the trackers read.

**Refunds**

| Refunded | What closes | What the owner does |
|---|---|---|
| The upgrade, within 24 hours of its own payment | Only the pack | Nothing more. The earlier purchases stay open |
| A product that lowered the upgrade's price | That product, and the pack at once ("This pack is closed") | Refund the upgrade too, in Razorpay. The CRM opens the incident "Refund the pack upgrade too" and closes it after that refund |

They go together because the other way round somebody could buy all five, upgrade for $15, refund the five and keep them all in the pack. The upgrade is always bought later, so its own 24 hours are still open whenever theirs are. A part refund closes nothing.

## Add-ons: one more product in the same payment

The owner, 28 December 2026: lead with the product of the most value and "then add ONS". Each product has two settings in `server/pay/catalogue.js`:

- **`addOns`**: what can be ticked beside it on `/buy/<id>`, best first, each with its one line. The page shows the first one that is on sale and that this browser has not bought (alone, as an add-on or inside the pack). The box is never ticked for the buyer. First pairing: `ads-with-claude` offers `zero-to-50`. It is the only one so far.
- **`next`**: the one offer on the order page after paying: `business-pack` (at the buyer's own price), one of the two calls, or nothing. "No thanks" stands beside it in the same size and is remembered for that order in that browser. `ads-with-claude` leads to `ads-call`, the other four products to the pack, the pack to the call. While the pack is not on sale, the call stands in for it (`nextOffer`).

To give a new product its add-ons, add those two lines to its entry. Nothing else in this repo changes. A test checks the settings.

- **Price:** both list prices, in the visitor's currency, in one Razorpay order. The browser sends only `add_on: "<id>"`. An add-on that is unknown, not listed beside the product, the product itself or a list is refused with 400; one that is not on sale with 409 (the test shop sells it anyway).
- **The order's notes** name both: `offer: soa-ads-with-claude` and `add_on: zero-to-50:1900`, the add-on and what it cost. `verify` works the amount out again from them.
- **The CRM** keeps one sale of the whole amount, with the add-on on the same row, so revenue counts it once. It accepts any pair of the five products and the call, and the pack with the call, so changing the settings here needs no CRM release. A **new** product must be in its `SOA_PRODUCTS` first.
- **The buyer** gets one email, one invoice that names both, and one order page with the files of both. The link names only the first product; the order says the rest. While Razorpay does not answer, the page shows the first product's files and says another may be missing.
- **A buy button** of a product with something to add opens `/buy/<id>` instead of the payment window, because the box is there.
- **Meta** gets one Purchase with the real total and both ids. `order_made` in the site's own count carries `add_on` when it was ticked.
- **Never list** the pack, or one of the five beside the pack. Before listing `live-call` as an add-on, write on the refund page that the call keeps its own refund rule; the checkout, the order page and the email already say it.

**Refunds of an order with an add-on** (Sight's rule, 28 December 2026, on the refund page). The amount decides, so give back one of these two sums in Razorpay:

| Refund | What closes |
|---|---|
| The whole payment | Everything |
| Exactly the add-on's price (in one refund or more) | Only the add-on |
| Any other part | Nothing |

There is no refund of the first product alone: give back the whole order, and the buyer can buy the other one again. An add-on that lowered the price of a pack upgrade closes that pack too when it is given back, as any counted product does.

## The New Year discount

The owner, 30 December 2026: "one click, apply this discount code like some button for Indian users", 20% off, for people already on the payment page. `ads-with-claude` only, rupees only: Rs 8,999 becomes **Rs 7,199**. An add-on keeps its price, so with `zero-to-50` it is Rs 8,898. One row with "Apply" on `/buy/ads-with-claude`, never applied by itself, and nowhere else: not on the product page, in ads or in emails.

- **All of it is `NEW_YEAR` in `server/pay/catalogue.js`**, the end too: the last second is 9 January 2027, 23:59:59 in India. To end it sooner, move `ends`. There is no countdown and nothing restarts for a visitor.
- **The browser sends only `discount: true`.** Country, product, date and amount are decided on the server. Asked for abroad, for another product or after the end, the order is made at the full price. The page then opens no window: it says the discount is not available any more, and the next tap pays the full price.
- **The order's receipt starts with `soa-newyear-`.** All 15 notes can be taken, and no ad id is dropped for this. `verify` accepts Rs 7,199 only on such an order, also after the end, so an order opened in time still opens its files.
- **The CRM** accepts Rs 7,199 as one more rupee price of the kit (`KIT_NEW_YEAR_INR` in `soa.ts`) and goes by the amount paid: receipt, invoice, refund, Purchase. Discounted sales there: `product = 'ads-with-claude' and currency = 'INR' and amount - coalesce(add_on_amount, 0) = 719900`.
- **Refunds** follow the rules above: the whole payment, or exactly the add-on's Rs 1,699. The pack upgrade counts list prices, and the kit takes it to its floor at either price.
- **Counted** as `discount_applied` in the site's own events (Traffic tab, "Products and checkouts"), and as `discount` on `order_made`.

## A sale

1. `<BuyLink>` opens Razorpay's window on the page. `POST /api/pay/order` makes the order: the server picks the price from `server/pay/catalogue.js` and the currency from the visitor's country (India rupees, everyone else dollars). `<Price>` shows the same amount, from `GET /api/pay/offers`. Product and call pages show a visitor in India rupees only, and stay blank where a price goes until that answer is here; without an answer in six seconds they show dollars with the rupee price below, also when the app never starts (`index.css`). The lists on the home page and `/products`, and the terms, name dollars for everybody.
2. `POST /api/pay/verify` checks the signature, reads the order and the payment back from Razorpay, checks product, amount and currency, captures, and tells the CRM.
3. The buyer lands on `/order?o=<product>&p=<payment id>&k=<key>`, their own link. It works again any time and closes after a full refund. A file is `GET /api/pay/download?...&f=<file id>`, which sends them to a private address that works for five minutes.

`/buy/<id>` is the same checkout as a page of its own. It takes over when a payment could not be confirmed, so nobody pays twice.

While Razorpay is down, a link with a good key still opens, a refunded one included, and the log says so. When Razorpay refuses for good (a wrong key, an unknown payment) the link stays closed and the log says `SOA REFUND CHECK BROKEN`: buyers are kept out until it is fixed.

## What the CRM must do (`growth-intake`)

The site posts this, with the header `x-site-key`. Two tries; a 4xx is not repeated.

| Field | Value |
|---|---|
| `kind` | `soa_payment` |
| `product_id` | an id from the table above |
| `provider` | `razorpay` |
| `order_id`, `payment_id`, `signature` | from Razorpay's window, already verified here |
| `amount_minor`, `currency` | cents or paise; `USD` or `INR` |
| `status` | `captured` |
| `email`, `phone` | from Razorpay, or null when the buyer gave none |
| `ip`, `user_agent` | the buyer's browser |
| `purchase_event_id` | `purchase-<payment id>` |
| `offer` | `soa-<product id>`, the note on the order |
| `event_id`, `landing_path`, `utm_*`, `ad_id`, `adset_id`, `campaign_id`, `fbclid`, `fbp`, `fbc` | the notes on the order, each only when known |

- **Tell products apart by the order's `offer` note, never by price.** `reel-factory`, `zero-to-50` and the agency's `copy-my-ai-setup` all cost 1900 USD cents on the same account. The hourly catch-up's `listCapturedPayments` picks the offer by price today, so it must be changed for these.
- **Meta:** the Purchase goes to dataset 1824206505534137, only when the order carries `fbp`, `fbc` or `fbclid`. The site adds those only while the visitor's tracking is on.
- **The link in the email:** `https://www.sightofanshul.com/order?o=<product>&p=<payment id>&k=<key>`, where the key is the hex HMAC-SHA256 of `soa-order|<product>|<payment id>` under the Razorpay key secret.
- **A pack upgrade** has `product_id: "pack-upgrade"` and the note `upgrade_of`; the CRM keeps the payment ids in it. It is one Purchase with what was really paid, and moves the buyer to the pack's follow-up emails ([below](#the-emails-after-a-sale)).
- **`soa_upgrade_basis`** is a question, not a sale: `product_id`, `payment_id` and `order_key` (the `k` of that buyer's order link), `mail_key` (its `m`, when there is one), plus `test`. The answer is `{ basis: [{ product, payment_id }], packs: [payment ids], mailbox }`; 403 for a wrong key, 404 while the order is not filed.
- **SIGHT credit (owner, 25 December 2026):** what a buyer paid for the First Job Call or the First Ads Call comes off SIGHT's price if they later buy it. On the invoice, take it off the one-time part, not the monthly support. He set no expiry or limit. A refunded call gives no credit. The paid call must be easy to find when a SIGHT invoice is made.
- **`test: true`** comes only from the test shop (below). The CRM then checks the payment with its own copy of the test keys, marks everything it saves as a test, writes the link with the test shop's address, emails only the owner's own addresses, sends the Purchase only with a code from Meta's Test Events tab, and issues no numbered invoice.

## The order page: one next offer

The owner, 26 December 2026: the free call is pitched once people know us and have invested. 28 December: one next offer, set per product (`next`, above). The files always come first and wait for nothing.

| They bought | Next offer | After it |
|---|---|---|
| `ads-with-claude` | The First Ads Call | |
| Another of the five products | The pack, at their price. While the pack is closed: the First Job Call | |
| The pack, or the upgrade | The First Job Call | SIGHT: the film or the text, and the free 15-minute call |
| A call, also as an add-on | Their booking | SIGHT, the same |

The offer shows only while it can be bought, and not to a browser that has bought it. The SIGHT film: [films.md](films.md#the-film-about-sight-on-the-order-page). The SIGHT link carries `utm_medium=buyer_page`, `utm_campaign=businesspack_buyer` (the product's id without hyphens, then `_buyer`) and an anonymous code of the sale in `utm_term` (`buyerRef`).

## The emails after a sale

They come from the CRM (repo upnrunning-crm: `growth-intake/upsell.ts`, words in `upsellTexts.ts`, rule in its AGENTS.md). They are off until the owner switches them on there: Mail, Mailboxes, "Emails after a purchase".

| They bought | Emails, counted from the payment |
|---|---|
| One of the five products | Up to four: getting started (day 1), the pack at their price (day 3), the First Job Call (day 6; for `ads-with-claude` the First Ads Call), SIGHT (day 10) |
| The pack, or the upgrade | Up to three: getting started with the pack (day 1), the First Job Call (day 6), SIGHT (day 10) |
| The First Job Call or the First Ads Call | One: SIGHT, a day after the call has ended. Nothing until a call is booked |

- **Buying more later:** the pack, its upgrade or the call moves the buyer to that path while the SIGHT email is still to come. With the pack that can make five in total, later than ten days after the first purchase. A second single product starts nothing new. No email goes to the same buyer twice.
- **Left out:** what the buyer already has (looked up by email address, by contact in the CRM and by the payments an upgrade counted), and an offer that is not on sale at that moment.
- **They stop** on a refund of any purchase, an unsubscribe, a booked SIGHT call or a reply. Booking the First Job Call does not stop them.
- **Unsubscribe:** `/unsubscribe?u=<token>` has the button, `POST /api/unsubscribe?u=<token>` does it, also for the mail app's own button. It needs no secret on the host.
- **Order of release:** the CRM half (upnrunning-crm PR 260) goes live first. Until then nobody holds an unsubscribe link, and the button answers "did not go through" with an address to write to. Before the emails are switched on, open one real token on the live page and see it say "Stopped."
- **Order of release for every product:** this rule is on the CRM branch `sight/buyer-emails-order`. The pages that describe it, and that branch, must both be live before the emails are switched on.
- The order page (`emailsLine` in `src/pages/Order.tsx`) and the privacy page say which emails a buyer may get. If the emails change, change both.

## Settings (on the host, never in this repo: [hosting.md](hosting.md))

| Name | What |
|---|---|
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Up N Running's live key, used only on `www.sightofanshul.com`. The CRM must hold the same pair, or its links and checks fail |
| `RAZORPAY_TEST_KEY_ID`, `RAZORPAY_TEST_KEY_SECRET` | the same account's test key, used only at every other address. The CRM holds the same pair. Selling does not need it |
| `SITE_INTAKE_KEY` | the CRM's `site_intake_key` |
| `SUPABASE_SERVICE_ROLE_KEY` | this site's Supabase project (`ddpubhkgcbcwncyeebzc`), to sign file links |

While one is missing, or a key is of the wrong kind for its address, every product reads as not on sale there and the order route answers 503.

**Are the keys good?** `GET /api/pay/health` asks Razorpay to list one order and answers `mode` (`live` or `test`), `accepted`, Razorpay's `status` (null: no usable keys, or no answer) and `checked_at`. It makes no order, moves no money and shows no key or order. Each running copy of the site keeps its answer for a minute. Open it after changing a key: on the live site it must say `live`, `true`, `200`.

## Putting a product on sale

All of these, then one change that sets both switches:

1. The owner has accepted the files. **This repo is public: files go to the private bucket `paid-products`**, at the paths in the catalogue, never into git. A new version gets a new folder (`v2`), so old links keep working through the catalogue. Where the catalogue has `claudePrompt`, open the final file and see that the prompt is in it (`PASTE-INTO-CLAUDE-CODE.md`; in the ads guide it is `5-audit-prompt.md`): the page lists it.
2. The CRM half is live, so the buyer gets the email that `/delivery` promises.
3. For `live-call`: `one-chat.zip` is in the bucket. The call waits for no film. Its hidden booking exists (Monday, Wednesday, Friday, 20:30 to 21:30 IST).
4. For `business-pack`: the owner has accepted the guide and all five products, and the zip was rebuilt from the final files without its draft notes. A new version of a product in it means a new version of the pack.
5. Before selling to the UK or EU on the 24-hour rule: buyers there have 14 days to change their mind on a download, unless they agree to instant delivery and accept losing that right. Ask the accountant, and add that tick box to the checkout. The same goes for the emails after a sale: the UK and EU also want a chance to refuse them while buying, which the payment window does not offer yet.
6. The CRM has the same ids and prices, live: `SOA_PRODUCTS` in `supabase/functions/growth-intake/soa.ts`, with the same lines in `soa.test.ts` and `AGENTS.md`. With the pack on sale the upgrade is too, so the CRM must also know `pack-upgrade` (its migration `growth_pack_upgrade`). It refuses a payment it does not know. For a product with `addOns` it must also accept the note `add_on` (CRM pull request 272 and its migration `growth_add_ons`, both live). `ads-with-claude` at 99 and 8999 is in CRM pull request 277, which merges before the website's new page: check that the live `growth-intake` function was deployed after it, before any test order. `business-pack` is there at 79 and 7199, and changes with its new price.
7. `sellable: true` in `server/pay/catalogue.js` and `checkoutUrl: "/buy/<id>"` in `src/lib/productsForSale.ts`. A test fails if they disagree.

## Trying it without money

**The test shop is the live build at `https://soa.upnrunning0.workers.dev`.** The same code and settings, but any address other than the live site uses only the test keys, so no real money can move there.

- Every product can be bought, on sale or not. Add `?currency=INR` or `?currency=USD` to choose; on the live site that is ignored and the country decides.
- **Order of switching on:** the CRM half first, then the test keys on the Worker. Without test keys the test shop sells nothing. A CRM that does not know `test` checks the payment with its live key, answers 401 and saves nothing.
- A strip on every page says it is a test shop, a call gives no booking link, and the address stays out of search.
- The download is always `test/test-file.txt` from the same private bucket, written there by the test shop itself, never a paid file: anyone can type Razorpay's test card.
- `POST /api/pay/test-refund?o=...&p=...&k=...`, with the order's own link, refunds the pretend payment, or what is left of it. After that the link must be closed. With `&part=add-on` only the add-on goes back, and only its files close.
- The visit is counted in `site_events` with `test: 1` on every row, and Meta's pixel does not load. `order_made` holds the order number, so a visit and its sale can be matched, there and on the live site. The Traffic tab leaves these rows out, and any visit opened with `utm_source=sight-test`. Delete them afterwards all the same.

`npm test` covers the rules with a stand-in for Razorpay. Only a real payment can prove a live capture, a foreign card and a UPI app opening from inside Instagram.

# Checkout and delivery

Razorpay (the Up N Running account) on this site, for six products. The owner decided five on 24 December 2026 and the pack on 25 December. Buyers see `live-call` as **First Job Call** (25 December); the id stays. Nothing is on sale until its switch is turned on, see "Putting a product on sale".

| Id | Dollars | Rupees, GST inside |
|---|---|---|
| `one-chat` | 19 | 1,699 |
| `ai-product` | 25 | 2,299 |
| `reel-factory` | 19 | 1,699 |
| `comment-to-customer` | 15 | 1,399 |
| `business-pack` | 59 | 5,299 |
| `live-call` | 99 | 8,999 |

**The pack** (The All-in-One Business Pack) is the four downloads and the guide The Missing Pieces, in one zip. The owner set the dollar price; the rupee price is Sight's proposal. The One Chat film is never in it. The saving on its page is worked out from the four prices (`src/lib/catalog.ts`).

## A sale

1. `<BuyLink>` opens Razorpay's window on the page. `POST /api/pay/order` makes the order: the server picks the price from `server/pay/catalogue.js` and the currency from the visitor's country (India rupees, everyone else dollars). `<Price>` shows the same amount, from `GET /api/pay/offers`.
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

- **Tell products apart by the order's `offer` note, never by price.** `one-chat`, `reel-factory` and the agency's `copy-my-ai-setup` all cost 1900 USD cents on the same account. The hourly catch-up's `listCapturedPayments` picks the offer by price today, so it must be changed for these.
- **Meta:** the Purchase goes to dataset 1824206505534137, only when the order carries `fbp`, `fbc` or `fbclid`. The site adds those only while the visitor's tracking is on.
- **The link in the email:** `https://www.sightofanshul.com/order?o=<product>&p=<payment id>&k=<key>`, where the key is the hex HMAC-SHA256 of `soa-order|<product>|<payment id>` under the Razorpay key secret.
- **SIGHT credit (owner, 25 December 2026):** what a buyer paid for the First Job Call comes off the install price if they later buy SIGHT. He set no expiry or limit. A refunded call gives no credit. The paid call must be easy to find when a SIGHT invoice is made.
- A payment made with Razorpay test keys is not sent.

## After a One Chat sale

- **The order page** shows the files, then the First Job Call while it is on sale, then SIGHT with the free 15-minute call. The SIGHT link carries `utm_medium=buyer_page`, `utm_campaign=onechat_buyer` and an anonymous code of the sale in `utm_term` (`buyerRef`).
- **Four emails over ten days** come from the CRM (`growth-intake/upsell.ts`, repo upnrunning-crm). They are off until the owner switches them on in the CRM: Mail, Mailboxes, "Emails after a purchase". They stop on a refund, an unsubscribe, a booked call or a reply.
- **Unsubscribe:** `/unsubscribe?u=<token>` has the button, `POST /api/unsubscribe?u=<token>` does it, also for the mail app's own button. It needs no secret on the host.
- **Order of release:** the CRM half (upnrunning-crm PR 260) goes live first. Until then nobody holds an unsubscribe link, and the button answers "did not go through" with an address to write to. Before the emails are switched on, open one real token on the live page and see it say "Stopped."
- The privacy page and the order page say all this. If the emails change, change both.

## Settings (on the host, never in this repo: [hosting.md](hosting.md))

| Name | What |
|---|---|
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Up N Running's key. The CRM must hold the same pair, or its links and checks fail |
| `SITE_INTAKE_KEY` | the CRM's `site_intake_key` |
| `SUPABASE_SERVICE_ROLE_KEY` | this site's Supabase project (`ddpubhkgcbcwncyeebzc`), to sign file links |

While one is missing, every product reads as not on sale and the order route answers 503.

## Putting a product on sale

All of these, then one change that sets both switches:

1. The owner has accepted the files. **This repo is public: files go to the private bucket `paid-products`**, at the paths in the catalogue, never into git. A new version gets a new folder (`v2`), so old links keep working through the catalogue. Where the catalogue has `claudePrompt`, open the final file and see that `PASTE-INTO-CLAUDE-CODE.md` is in it: the page lists it.
2. The CRM half is live, so the buyer gets the email that `/delivery` promises.
3. For `live-call` and `one-chat`: the film is in the download, and `waitsForFilm` is removed in `src/lib/productsForSale.ts`. The call's hidden booking exists (Monday, Wednesday, Friday, 20:30 to 21:30 IST).
4. For `business-pack`: the owner has accepted the guide and all four products, The Reel Factory's direction is settled, and the zip was rebuilt from the final files without its draft notes. A new version of a product in it means a new version of the pack.
5. Before selling to the UK or EU on the 24-hour rule: buyers there have 14 days to change their mind on a download, unless they agree to instant delivery and accept losing that right. Ask the accountant, and add that tick box to the checkout. The same goes for the emails after a One Chat sale: the UK and EU also want a chance to refuse them while buying, which the payment window does not offer yet.
6. `sellable: true` in `server/pay/catalogue.js` and `checkoutUrl: "/buy/<id>"` in `src/lib/productsForSale.ts`. A test fails if they disagree.

## Trying it without money

Put Razorpay **test** keys on the host and open the site with `?currency=INR` or `?currency=USD`; with live keys that is ignored and the country decides. `npm test` covers the rules with a stand-in for Razorpay.

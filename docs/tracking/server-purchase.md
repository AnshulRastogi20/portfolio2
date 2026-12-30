# The server Purchase: plan

> **Replaced in part, 24 December 2026.** The checkout is Razorpay on this site, not the Socioverse store. What the CRM receives, and its rules, are in [../checkout.md](../checkout.md). Sections 1 to 3 and 5 still stand, with the Razorpay payment id in `event_id`; section 4 does not.

Written 24 December 2026. **Not built.** It needs a change in the CRM and one in Socioverse, listed below, and neither was touched here. It assumes the checkout is the owner's Socioverse store; if another checkout is chosen, sections 1 and 2 stand and section 4 changes.

The browser never reports a sale. A test in this repo fails if anyone adds one.

## 1. What is sent

One event per paid order, to dataset **1824206505534137** (SightOfAnshul).

| Product id | Product | Value | Currency | Page (`event_source_url`) |
|---|---|---|---|---|
| `ai-product` | Build an AI Product Strangers Pay For | 25 | USD | https://www.sightofanshul.com/ai-product |
| `reel-factory` | The Reel Factory | 19 | USD | https://www.sightofanshul.com/reel-factory |
| `comment-to-customer` | Comment to Customer | 15 | USD | https://www.sightofanshul.com/comment-to-customer |
| `zero-to-50` | Zero to 50 Clicks a Day | 19 | USD | https://www.sightofanshul.com/zero-to-50 |
| `ads-with-claude` | What Is Wrong With My Ads? | 99 | USD | https://www.sightofanshul.com/ads-with-claude |
| `business-pack` | The All-in-One Business Pack | 79 | USD | https://www.sightofanshul.com/business-pack |
| `pack-upgrade` | The pack for a buyer of single products | what was paid, 15 to 64 | USD | https://www.sightofanshul.com/business-pack |
| `live-call` | First Job Call | 99 | USD | https://www.sightofanshul.com/live-call |
| `ads-call` | First Ads Call | 99 | USD | https://www.sightofanshul.com/ads-call |

The value and currency in the table are the list prices. **The event sends what was actually paid**: `amount_cents / 100` and `currency` from the order, so a discount or a rupee price is reported as it happened.

| Field | Value |
|---|---|
| `event_name` | `Purchase` |
| `event_id` | `purchase-<Socioverse order id>` |
| `event_time` | when the order was paid (the webhook's own time), in seconds, at most 7 days old |
| `action_source` | `website` |
| `custom_data` | `value`, `currency`, `content_ids: ["<product id>"]`, `content_name`, `content_type: "product"`, `num_items: 1`, `order_id`. With an add-on it is still one event: the whole amount, both ids, `num_items: 2` |
| `user_data` | `em` (SHA-256 of the trimmed, lower-case email), `fbp`, `fbc`, `client_ip_address`, `client_user_agent`; the last four unhashed |

The product ids are the ones in `src/lib/productsForSale.ts`, so Meta sees the same product in ViewContent, InitiateCheckout and Purchase.

## 2. When it is sent, and when it is not

Send only when **all** of these hold:

1. The webhook's signature is valid and the event is `planet.order.paid` (Socioverse sends it only after payment **and** delivery).
2. `status` is `paid`, `amount_cents` is a whole number above 0, and `provider` is not `free`. A complimentary order is not a sale.
3. The order's `product_id` is one of those above. Anything else is ignored.
4. The order carries `fbp`, `fbc` or `fbclid`. This site adds those only while the visitor's tracking is on, so their absence means the visitor declined, never answered where the law asks first, or did not come through this site. The sale is still recorded in the CRM; only Meta is not told.

A repeat delivery sends the same `event_id`, so Meta counts the order once. A refund sends nothing to Meta: judge ads on the business's own orders with refunds taken out, never on Meta's count.

## 3. Which access sends it

No new token is needed. On 24 December 2026 Sight's existing Meta access (system user "sight", full access to this dataset) sent one harmless event, `SightSetupTest`, and Meta answered `events_received: 1`. Leave that event out of any numbers.

- **Real sales:** the CRM's `growth-intake` function, reading the token from the CRM's Vault.
- **Tests:** Sight's own `api_call` to `POST /v25.0/1824206505534137/events`.

A token value is never printed, copied into a file or put in this repo.

## 4. What each repo needs

### CRM (`supabase/functions/growth-intake`)

1. **Settings per site.** Today there is one `meta_capi_token`, one `meta_capi_dataset_id`, one `meta_capi_test_code` and one `growth_site_url`, all for UP N RUNNING. Give `capiConfig` and `eventUrl` a site argument:

   | Site | Dataset | Used by |
   |---|---|---|
   | `upnrunning` (the default; keeps today's setting names) | 1752106079190414 | every event sent today: Lead, Schedule, Purchase |
   | `sightofanshul` | 1824206505534137 | only the products above |

   The existing names must keep their meaning, so SIGHT's events do not move. Test it: a Lunch, a free call and an AI setup sale still go to 1752106079190414, and none of them to the new dataset.
2. **A product map**, a setting `growth_soa_products`: `{ "<Socioverse product id>": "ai-product", ... }`, with one entry for every product in the table of section 1, `business-pack` included. The Socioverse ids exist once the products are created in the store.
3. **`onOrderPaid`** answers "other product" to everything except Lunch 1 today. Add a branch for the mapped products: record the buyer and the order once per order id, then send the event from section 1 if section 2 allows it. A buyer of these products is a contact with a tag, **not** a deal, or it would count as a SIGHT sale.
4. **Consent.** The existing `consented()` looks for a context row that only upnrunning.in writes. For these products use rule 4 of section 2 instead.
5. **`fbc`:** use the order's `fbc`; only when it is missing, build it from `fbclid`.
6. **The test code** must be per site too, and must be emptied after the test: while it is set, real sales go to the test tab only.
7. **A failed send** opens the existing incident. Answer the webhook with an error only when the retry is safe (the order is already recorded, and the event id is the same).

### Socioverse

1. **Create the products of section 1, `business-pack` included,** in the owner's store, with the prices above, and give their ids to the CRM. The $99 call is a paid booking.
2. **The buyer's browser.** Meta's reference lists `client_user_agent` as required for website events. The checkout does not record it, and `planet.order.paid` does not carry it. Save the user agent and IP address of the `create-checkout` request on the order, and add them to the paid webhook as `client_user_agent` and `client_ip_address` for the owner's own store only.
3. **Nothing else.** The checkout already accepts all the tags this site adds (`utm_*`, `ad_id`, `adset_id`, `campaign_id`, `fbclid`, `gclid`, `fbp`, `fbc`), stores them on the order and returns them as `data.attribution`. Values are cut at 200 characters; this site leaves out a click id longer than that instead of sending a broken one.
4. **A webhook subscription** to `planet.order.paid` from that store to `growth-intake`, signed with the secret the CRM already checks. Confirm it covers the store's workspace.

### This site

Set each product's `checkoutUrl` in `src/lib/productsForSale.ts` when its checkout works.

## 5. Proving it, without a real payment

1. Take the code shown in the dataset's **Test Events** tab in Events Manager. An invented code is accepted by Meta but does not show there.
2. In the CRM's tests, pass a signed sample `planet.order.paid` for each product. Check the dataset, product id, value, currency and event id, and that a free order, an unknown product and an order without ids send nothing.
3. Send one Purchase with that code. It passes when the Test Events tab shows it as a **server** event with value, currency and event id. Send it a second time: it must be marked as a duplicate, not counted again.
4. Remove the code. After the first real sale, compare the order with `GET /1824206505534137/stats?aggregation=event`.

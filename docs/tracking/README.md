# Tracking on sightofanshul.com

One module, `src/tracking`, rendered once in `src/App.tsx`. Pages do not report anything themselves.

| Moment | Site analytics (`site_events`) | Meta |
|---|---|---|
| A page is opened, on landing or by moving around | `page_view` | PageView |
| A product page is opened | `product_view` | ViewContent |
| A product's checkout is opened | `checkout_opened` | InitiateCheckout |
| Razorpay's order is made, just before its window opens. Holds the order number, which the CRM's sale also has | `order_made` | - |
| A discount is applied on the payment page, once per page load. `order_made` carries `discount` when it was used | `discount_applied` | - |
| Any other link or button | `link_click`, `button_click` | - |
| A form is saved (which one, never what was typed; a failed or invalid try is not counted) | `form_submit` | - |
| A film is played, 25, 50, 75 percent, finished. Seconds really played, not the position. A product's sales film also names the product: [../films.md](../films.md) | `film_play`, `film_25`, `film_50`, `film_75`, `film_complete` | - |
| A sale | - | Purchase, from the server only: [server-purchase.md](server-purchase.md) |

Page views, product views and checkouts opened carry the same id in both places. Every page and link today: [audit.md](audit.md).

`/order`, `/unsubscribe` and `/admin` are private: no page view, no clicks, and the pixel does not start there. One exception, by name: on `/order`, `trackOrderPage` counts the film about SIGHT (`film_*`, `props.film = "buyer film"`) and the click on the free call (`link_click`, `props.place = "sight step"`), both with the product. The path is written as `/order`; the address, which opens the files, is in no row. It needs the same permission, and nobody is asked on that page.

## Building a page

```tsx
import { BuyLink, Price, trackFilm, useProductView } from "@/tracking";

useProductView("ai-product");                      // in the product page
<BuyLink product="ai-product">Get it for <Price product="ai-product" /></BuyLink> // the buy button, in the visitor's currency
useEffect(() => trackFilm(ref.current!, "reel-factory sample"), []);  // any other <video> on this site
```

- **Products** are in `src/lib/productsForSale.ts`. `BuyLink` renders nothing while a product's `checkoutUrl` is null. Fill it in only when the product can be delivered: [../checkout.md](../checkout.md).
- **Ordinary links and buttons** need nothing. For a better name add `data-track="..."`; for a place other than nav, footer or the section's id add `data-place="..."`; to leave something out add `data-no-track`.
- **Forms** call `trackForm("contact")` where the save has succeeded, not on submit.
- **A checkout shown inside the page** (an iframe) gets its address from `checkoutAddress(url)`, read once. Links need no such thing.
- **Links to the Socioverse store (`socioverse.io/d/...`) and to `upnrunning.in`** get the visit's ad tags at the moment of the click. Write the plain address.
- **A route that becomes a client-side redirect** goes into `isRedirectPath` in `src/tracking/config.ts`, or it counts as an extra page view.

## Permission

The same rules as upnrunning.in. In the EU, EEA, UK and Switzerland, and when the country is unknown, this module sends and stores nothing before Accept; the landing tags wait in the open page's memory. Elsewhere it runs until Decline.

One older count is outside that rule: `/workbook` writes page seen, form seen and sent to `workbook_events`, with an id kept for the tab, before any answer. It stops on Decline and `?notrack=1`, and the privacy page says so.

`?notrack=1` on any address switches a browser off for good: open `https://www.sightofanshul.com/?notrack=1` once on each of your own devices. The country comes from `/api/region`.

When tracking is off, buy links keep the campaign names but not `fbclid`, `gclid`, `fbp` or `fbc`. The privacy page describes all of this; change both together.

It runs only on the real domains and in the test shop ([../checkout.md](../checkout.md)), where every row says `test: 1` and the pixel stays off. Never on localhost or a preview.

## The pixel

Dataset `1824206505534137`, "SightOfAnshul", in the same portfolio as the owner's other pixels. The id is public and has its default in `config.ts`; `VITE_META_PIXEL_ID=""` switches Meta off and leaves the rest working.

Meta's script needs two flags here, both set in `pixel.ts`. By default it sends its own PageView on every route change and ignores ours after the first. Test this against the real script if you touch that file: a mock cannot show it.

## Checking it

- `npm test` covers the rules above.
- A robot browser proves nothing about Meta: its script stays silent there, and Meta drops what does arrive. Use the dataset's own numbers, `GET /1824206505534137/stats?aggregation=event`, or the Test Events tab with a normal browser. Leave `SightSetupTest` (24 December 2026, a setup check) out of any count.

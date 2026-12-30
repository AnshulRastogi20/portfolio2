import { CATALOGUE, currencyFor, discountOn, onSale, openAddOns, priceLabel } from "../../server/pay/catalogue.js";
import { json } from "../../server/pay/http.js";
import { razorpayKeys, ready } from "../../server/pay/services.js";

/**
 * The prices this visitor pays, in the currency the payment window will use, which products can be bought right now, and what can be ticked
 * beside each (`total` is both together, so the page adds nothing up). A product with a discount for this visitor says so with its lower price, and
 * its add-ons with their total at that price. `test` is there only in the test shop, where every product can be bought with pretend money, on sale or not.
 */
export function GET(request) {
  const asked = new URL(request.url).searchParams.get("currency");
  const test = Boolean(razorpayKeys(request)?.test);
  const currency = currencyFor(request.headers.get("x-vercel-ip-country"), asked, test);
  const set = ready(request);
  const label = (minor) => priceLabel(minor, currency);
  const addOnsOf = (p, discount) =>
    openAddOns(p, test).map(({ id, line }) => {
      const { name, minor } = CATALOGUE[id];
      return { id, name, line, price: label(minor[currency]), total: label(p.minor[currency] + minor[currency]), ...(discount ? { discounted: label(discount.minor + minor[currency]) } : {}) };
    });
  const offers = Object.fromEntries(
    Object.entries(CATALOGUE).map(([id, p]) => {
      const open = set && (test || onSale(p));
      const discount = open ? discountOn(id, currency) : null;
      const addOns = open ? addOnsOf(p, discount) : [];
      return [
        id,
        {
          price: label(p.minor[currency]),
          open,
          ...(discount ? { discount: { id: discount.id, name: discount.name, off: discount.off, until: discount.until, price: label(discount.minor) } } : {}),
          ...(addOns.length ? { add_ons: addOns } : {}),
        },
      ];
    }),
  );
  return json({ currency, offers, ...(test ? { test } : {}) });
}

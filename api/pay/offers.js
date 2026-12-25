import { CATALOGUE, currencyFor, onSale, priceLabel } from "../../server/pay/catalogue.js";
import { json } from "../../server/pay/http.js";
import { razorpayKeys, ready } from "../../server/pay/services.js";

/**
 * The prices this visitor pays, in the currency the payment window will use, and which products can be bought right now. `test` is there
 * only in the test shop, where every product can be bought with pretend money, on sale or not.
 */
export function GET(request) {
  const asked = new URL(request.url).searchParams.get("currency");
  const test = Boolean(razorpayKeys(request)?.test);
  const currency = currencyFor(request.headers.get("x-vercel-ip-country"), asked, test);
  const set = ready(request);
  const offers = Object.fromEntries(
    Object.entries(CATALOGUE).map(([id, p]) => [id, { price: priceLabel(p.minor[currency], currency), open: set && (test || onSale(p)) }]),
  );
  return json({ currency, offers, ...(test ? { test } : {}) });
}

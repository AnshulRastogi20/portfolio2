import { CATALOGUE, currencyFor, onSale, priceLabel } from "../../server/pay/catalogue.js";
import { json } from "../../server/pay/http.js";
import { ready } from "../../server/pay/services.js";

/** The prices this visitor pays, in the currency the payment window will use, and which products can be bought right now. */
export function GET(request) {
  const asked = new URL(request.url).searchParams.get("currency");
  const currency = currencyFor(request.headers.get("x-vercel-ip-country"), asked, process.env.VERCEL_ENV);
  const live = ready();
  const offers = Object.fromEntries(
    Object.entries(CATALOGUE).map(([id, p]) => [id, { price: priceLabel(p.minor[currency], currency), open: live && onSale(p) }]),
  );
  return json({ currency, offers });
}

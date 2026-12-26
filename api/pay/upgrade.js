import { priceLabel } from "../../server/pay/catalogue.js";
import { json, why } from "../../server/pay/http.js";
import { razorpayKeys, ready } from "../../server/pay/services.js";
import { packOffer } from "../../server/pay/upgrade.js";

/**
 * The pack's price for the buyer who holds this order link, or null. Asked for after the files are on the page, so it never holds them back.
 * It says how many of their products count, never which: an address typed at payment must not show what somebody else bought.
 */
export async function GET(request) {
  const keys = razorpayKeys(request);
  if (!keys || !ready(request)) return json({ offer: null });
  try {
    const offer = await packOffer(new URL(request.url).searchParams, keys);
    if (!offer) return json({ offer: null });
    const { amount, pack, singles, currency, count, usd, mailbox } = offer;
    const label = (minor) => priceLabel(minor, currency);
    return json({ offer: { price: label(amount), pack: label(pack), singles: label(singles), least: amount > pack - singles, count, usd, mailbox } });
  } catch (error) {
    console.error("soa pack offer not worked out", why(error));
    return json({ error: "could not be worked out" }, 502);
  }
}

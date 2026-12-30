import { CATALOGUE, currencyFor, discountOn, namesOf, onSale, openAddOns, PACK_UPGRADE, productOf } from "../../server/pay/catalogue.js";
import { json, readBody, sameOrigin, text, why } from "../../server/pay/http.js";
import { addOnNote, notesOf, orderNotes, receiptFor } from "../../server/pay/rules.js";
import { razorpay, razorpayKeys, ready } from "../../server/pay/services.js";
import { packOffer } from "../../server/pay/upgrade.js";

/** An upgrade order that was opened and not paid is used again, but only at the same price and with the same answer about tracking. */
const usable = (order, amount, notes) =>
  ["created", "attempted"].includes(order.status) &&
  order.amount === amount &&
  ["upgrade_of", "fbclid", "fbp", "fbc"].every((key) => (notesOf(order)[key] ?? "") === (notes[key] ?? ""));

/** Amount, currency, receipt and own notes of this order, or null when a pack upgrade is not offered to this buyer. */
async function terms(request, body, product, addOn, keys) {
  if (body.product === PACK_UPGRADE) return packOffer(new URLSearchParams(text(body.from, 400) ?? ""), keys);
  const currency = currencyFor(request.headers.get("x-vercel-ip-country"), body.currency, keys.test);
  const extra = addOn ? CATALOGUE[addOn].minor[currency] : 0;
  // Asked for and not to be had (abroad, another product, after its end): the full price, never a refusal.
  const discount = body.discount === true ? discountOn(body.product, currency) : null;
  return {
    amount: (discount ? discount.minor : product.minor[currency]) + extra,
    currency,
    discounted: Boolean(discount),
    receipt: receiptFor(body.product, Boolean(discount)),
    own: addOn ? { add_on: addOnNote(addOn, extra) } : {},
  };
}

/** Why the ticked add-on cannot be sold with this product, or null. Only one that the catalogue lists beside it can. */
function addOnRefusal(addOn, product, testing) {
  if (addOn === undefined || addOn === null) return null;
  if (typeof addOn !== "string" || !product.addOns?.some((a) => a.id === addOn)) return json({ error: "unknown add-on" }, 400);
  return openAddOns(product, testing).some((a) => a.id === addOn) ? null : json({ error: "that add-on is not on sale" }, 409);
}

/**
 * Makes the Razorpay order. The browser says which product, which add-on if one was ticked, whether the discount was applied, and where the visit came from; the price, the
 * currency and whether there is a discount are decided here. `discounted` in the answer says that it counted, so the page never opens the window at another price than it showed.
 * The key id in the answer is public, the secret never leaves the server.
 *
 * A pack upgrade also needs `from`, the buyer's own order link, because its price depends on what they bought (server/pay/upgrade.js).
 */
export async function POST(request) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const { body, refuse } = await readBody(request, 6000);
  if (refuse) return refuse;
  const product = productOf(body.product);
  if (!product) return json({ error: "unknown product" }, 404);
  const keys = razorpayKeys(request);
  // Whether an upgrade is on sale is asked in packOffer: it follows the pack.
  if (body.product !== PACK_UPGRADE && !onSale(product) && !keys?.test) return json({ error: "not on sale yet" }, 409);
  if (!keys || !ready(request)) return json({ error: "payments are not set up" }, 503);
  const refusal = addOnRefusal(body.add_on, product, keys.test);
  if (refusal) return refusal;
  const addOn = body.add_on ?? null;

  try {
    const sale = await terms(request, body, product, addOn, keys);
    if (!sale) return json({ error: "there is no pack price for this order" }, 409);
    const { amount, currency, receipt, note, own, discounted, made = [] } = sale;
    const notes = { ...orderNotes(body.product, body), ...own, ...(note ? { upgrade_of: note } : {}) };
    const order =
      made.find((o) => usable(o, amount, notes)) ??
      (await razorpay(keys, "POST", "/orders", {
        amount,
        currency,
        receipt,
        // Razorpay captures by itself: a buyer whose browser never comes back has still paid, and the CRM's hourly catch-up finds the sale.
        payment: { capture: "automatic", capture_options: { automatic_expiry_period: 12, manual_expiry_period: 7200, refund_speed: "normal" } },
        notes,
      }));
    return json({ order_id: order.id, amount: order.amount, currency: order.currency, ...(discounted ? { discounted } : {}), key_id: keys.id, name: namesOf(addOn ? [body.product, addOn] : [body.product]) });
  } catch (error) {
    console.error("soa order failed", why(error));
    return json({ error: "could not start the payment" }, 502);
  }
}

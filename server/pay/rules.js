import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { CATALOGUE, NEW_YEAR, offerNote, PACK, PACK_UPGRADE, productOf, SINGLES, upgradeMinor } from "./catalogue.js";

/** The payment rules, without any network. Ported from the agency site (repo website, src/lib/lunch.ts and setup.ts). */

/** What may ride on an order, under the names the CRM reads. Razorpay allows 15 notes of 256 characters; `offer` is one of them, and the last is `add_on`, or `upgrade_of` of a pack upgrade. */
export const NOTE_KEYS = [
  "event_id",
  "landing_path",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "ad_id",
  "adset_id",
  "campaign_id",
  "fbclid",
  "fbp",
  "fbc",
];
/** A cut campaign name is still useful; a cut click id is a wrong one, so these are left out instead. */
const WHOLE_OR_NOTHING = ["fbclid", "fbp", "fbc"];

/** @param {string} id the product @param {Record<string, unknown>} input @returns {Record<string, string>} */
export function orderNotes(id, input) {
  /** @type {Record<string, string>} */
  const out = { offer: offerNote(id) };
  for (const key of NOTE_KEYS) {
    const raw = input[key];
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value) continue;
    if (!WHOLE_OR_NOTHING.includes(key)) out[key] = value.slice(0, 200);
    else if (value.length <= 256) out[key] = value;
  }
  return out;
}

/**
 * The order's receipt. It also says that the New Year discount was used, because all 15 notes can be taken and no ad id may be dropped for it.
 * Only this server writes one. Razorpay allows 40 characters.
 * @param {string} id @param {boolean} discounted
 */
const NEW_YEAR_RECEIPT = "soa-newyear-";
export const receiptFor = (id, discounted) => `${discounted ? NEW_YEAR_RECEIPT : "soa-"}${Date.now().toString(36)}-${id}`.slice(0, 40);
/** @param {string} id */
const discounted = (id, order) => id === NEW_YEAR.product && order.currency === NEW_YEAR.currency && String(order.receipt ?? "").startsWith(NEW_YEAR_RECEIPT);

/** The notes as a plain record (Razorpay sends [] when an order has none). */
export const notesOf = (order) => (order?.notes && !Array.isArray(order.notes) ? order.notes : {});

const same = (a, b) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};
const hmac = (secret, message) => createHmac("sha256", secret).update(message).digest("hex");

/** Razorpay's checkout signature: HMAC-SHA256 of "<order id>|<payment id>" with the key secret. */
export const signatureOk = (orderId, paymentId, signature, secret) => same(hmac(secret, `${orderId}|${paymentId}`), signature);

/**
 * The purchases whose prices came off a pack upgrade, as the order's note: "reel-factory:pay_x,zero-to-50:pay_y". Five fit in the 256 characters.
 * @param {{ product: string, payment_id: string }[]} owned
 */
export const countedNote = (owned) => owned.map((o) => `${o.product}:${o.payment_id}`).join(",");

/** The same list read back from an order. Null when it is not one this site wrote. @returns {{ product: string, payment_id: string }[] | null} */
export function countedOf(order) {
  const owned = String(notesOf(order).upgrade_of ?? "").split(",").map((part) => {
    const [product, payment_id] = part.split(":");
    return { product, payment_id };
  });
  const good = owned.every((o) => SINGLES.includes(o.product) && /^pay_[A-Za-z0-9]{6,40}$/.test(o.payment_id ?? ""));
  return good && new Set(owned.map((o) => o.product)).size === owned.length ? owned : null;
}

/** The add-on as the order's note: the product and what it cost, so a later price change never moves what its refund is. @param {string} id @param {number} minor */
export const addOnNote = (id, minor) => `${id}:${minor}`;

/**
 * The add-on read back from an order: null when it has none, undefined when the note is not one this site wrote.
 * @returns {{ id: string, minor: number } | null | undefined}
 */
export function addOnOf(order) {
  const { offer, add_on: note } = notesOf(order);
  if (note === undefined) return null;
  const [, id, minor] = String(note).match(/^([a-z0-9-]+):([1-9]\d*)$/) ?? [];
  const sold = id !== undefined && Object.prototype.hasOwnProperty.call(CATALOGUE, id) && id !== PACK && offer !== offerNote(id) && offer !== offerNote(PACK_UPGRADE);
  return sold ? { id, minor: Number(minor) } : undefined;
}

/**
 * What an order for this product must cost: the catalogue's price and the add-on's, or for an upgrade the pack less what its note counts.
 * The add-on need not be listed beside the product any more: somebody may be paying while the settings change. For the same reason an order
 * made with the New Year discount keeps its price after the discount has ended.
 */
function priceOn(id, order) {
  if (id !== PACK_UPGRADE) {
    const addOn = addOnOf(order);
    if (addOn === undefined || (addOn && CATALOGUE[addOn.id].minor[order.currency] !== addOn.minor)) return undefined;
    const price = discounted(id, order) ? NEW_YEAR.minor : productOf(id)?.minor[order.currency];
    return price === undefined ? undefined : price + (addOn?.minor ?? 0);
  }
  const owned = countedOf(order);
  return owned && (order.currency === "USD" || order.currency === "INR") ? upgradeMinor(owned.map((o) => o.product), order.currency) : undefined;
}

/** True when the payment is for this order, at this product's price in the order's currency, and money has moved. */
export function paymentMatches(id, order, payment) {
  const price = priceOn(id, order);
  return (
    price !== undefined &&
    notesOf(order).offer === offerNote(id) &&
    payment.order_id === order.id &&
    order.amount === price &&
    payment.amount === order.amount &&
    payment.currency === order.currency &&
    (payment.status === "authorized" || payment.status === "captured")
  );
}

/** Fully given back. A partial refund is not: that buyer keeps access, unless it was the add-on's (below). */
export const refunded = (payment) => payment.status === "refunded" || payment.refund_status === "full";

/**
 * Only the add-on was given back: a part refund of exactly its price closes it and nothing else. Any other part refund closes nothing. The CRM
 * goes by the same rule (growth_setup_claim).
 */
export const addOnRefunded = (payment, addOn) => Boolean(addOn) && !refunded(payment) && payment.amount_refunded === addOn.minor;

/** The id of the sale event the CRM sends to Meta. The browser never sends one. */
export const purchaseEventId = (paymentId) => `purchase-${paymentId}`;

/** Razorpay leaves "" or a placeholder when the buyer skipped a field; only a real value is kept. */
export function contactFrom(payment) {
  const email = typeof payment.email === "string" && payment.email.includes("@") && !payment.email.endsWith("@razorpay.com") ? payment.email.trim().slice(0, 320) : null;
  const phone = typeof payment.contact === "string" && payment.contact.replace(/\D/g, "").length >= 6 ? payment.contact.trim().slice(0, 30) : null;
  return { email, phone };
}

/**
 * The key on a buyer's own link, so it cannot be guessed and one product's link never opens another. The CRM builds the same link for its
 * email. Replacing the Razorpay key secret ends the links already sent.
 */
export const orderKey = (id, paymentId, secret) => hmac(secret, `soa-order|${id}|${paymentId}`);

export const orderPath = (id, paymentId, secret) => `/order?${new URLSearchParams({ o: id, p: paymentId, k: orderKey(id, paymentId, secret) })}`;

export const orderKeyOk = (id, paymentId, key, secret) =>
  productOf(id) !== null &&
  typeof paymentId === "string" &&
  /^pay_[A-Za-z0-9]{6,40}$/.test(paymentId) &&
  typeof key === "string" &&
  same(orderKey(id, paymentId, secret), key);

/**
 * An anonymous code for one sale, for the tags on links to SIGHT: a call booked under another address still stops that buyer's follow-up
 * emails. The CRM works out the same value (supabase/schemas/66_growth_upsell.sql).
 */
export const buyerRef = (paymentId) => createHash("sha256").update(paymentId).digest("hex").slice(0, 12);

/** The booking page with the payment id and the buyer's email filled in. */
export function bookingAddress(base, paymentId, email) {
  const url = new URL(base);
  url.searchParams.set("payment_id", paymentId);
  if (email) url.searchParams.set("email", email);
  return url.toString();
}

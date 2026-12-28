import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { offerNote, PACK_UPGRADE, productOf, SINGLES, upgradeMinor } from "./catalogue.js";

/** The payment rules, without any network. Ported from the agency site (repo website, src/lib/lunch.ts and setup.ts). */

/** What may ride on an order, under the names the CRM reads. Razorpay allows 15 notes of 256 characters; `offer` is one of them, and `upgrade_of` of a pack upgrade the last. */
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

/** What an order for this product must cost: the catalogue's price, or for an upgrade the pack less what its note counts. */
function priceOn(id, order) {
  if (id !== PACK_UPGRADE) return productOf(id)?.minor[order.currency];
  const owned = countedOf(order);
  return owned && (order.currency === "USD" || order.currency === "INR") ? upgradeMinor(owned.map((o) => o.product), order.currency) : undefined;
}

/** True when the payment is for this order, at this product's full price in the order's currency, and money has moved. */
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

/** Fully given back. A partial refund is not: that buyer keeps access. */
export const refunded = (payment) => payment.status === "refunded" || payment.refund_status === "full";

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

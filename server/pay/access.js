import { namesOf, PACK_UPGRADE, productOf } from "./catalogue.js";
import { why } from "./http.js";
import { addOnOf, addOnRefunded, countedOf, orderKeyOk, refunded } from "./rules.js";
import { razorpay } from "./services.js";

const readPayment = (keys, id) => razorpay(keys, "GET", `/payments/${encodeURIComponent(id)}`);
const readOrder = (keys, payment) => razorpay(keys, "GET", `/orders/${encodeURIComponent(payment.order_id)}`);

/** Whether a product bought with this payment, alone or as its add-on, was not given back. */
export async function stillTheirs(keys, { product, payment_id }) {
  const payment = await readPayment(keys, payment_id);
  if (refunded(payment)) return false;
  // Only a payment with a part given back needs its order read, to see which part that was.
  if (!payment.amount_refunded) return true;
  const addOn = addOnOf(await readOrder(keys, payment));
  return !(addOn?.id === product && addOnRefunded(payment, addOn));
}

/**
 * The files of these products. An add-on's file ids carry its product, because two products can use the same id; the first product's stay as
 * they are in links already sent. `of` names the product when there is more than one.
 */
const filesOf = (id, items) =>
  items.flatMap((item) => productOf(item).files.map((f) => ({ ...f, id: item === id ? f.id : `${item}.${f.id}`, ...(items.length > 1 ? { of: productOf(item).name } : {}) })));

/**
 * What a buyer's link opens now. The key must match its product and payment, and the payment must not be fully refunded: access ends with
 * the refund (owner, 24 Dec 2026). While Razorpay is down (no answer, a 5xx, a 429) the buyer is let in and it is logged, because someone
 * who paid must not be locked out by a passing outage. A refusal that will not pass by itself (a wrong key, an unknown payment) keeps the
 * link closed as "unchecked" and is logged as broken: left open, it would switch the refund check off until somebody noticed.
 *
 * `items` are the products this payment holds now: the one in the link and its add-on, which only the order names. An add-on that was given
 * back alone is `closed`. During an outage the add-on is not known: `payment` is null then, and the page says something may be missing.
 *
 * A pack upgrade also closes, as "linked", when a purchase that lowered its price was refunded. Otherwise somebody could buy all five,
 * upgrade for the least it can cost, refund the five and keep them all in the pack. The buyer then gets the upgrade's money back too.
 */
export async function openOrder(query, keys) {
  const id = query.get("o");
  const paymentId = query.get("p");
  if (!orderKeyOk(id, paymentId, query.get("k"), keys.secret)) return { state: "invalid" };
  const found = { id, paymentId, product: productOf(id), payment: null, test: keys.test, addOn: null, closed: null, items: [id], files: filesOf(id, [id]), name: namesOf([id]) };
  try {
    const payment = await readPayment(keys, paymentId);
    if (refunded(payment)) return { ...found, payment, state: "refunded" };
    const order = await readOrder(keys, payment);
    if (id === PACK_UPGRADE) {
      const kept = await Promise.all((countedOf(order) ?? []).map((o) => stillTheirs(keys, o)));
      return { ...found, payment, state: kept.every(Boolean) ? "open" : "linked" };
    }
    const addOn = addOnOf(order) ?? null;
    const closed = addOnRefunded(payment, addOn) ? addOn.id : null;
    const items = addOn && !closed ? [id, addOn.id] : [id];
    return { ...found, payment, addOn, closed, items, files: filesOf(id, items), name: namesOf(items), state: "open" };
  } catch (error) {
    const status = error?.status ?? 0;
    const lasting = status >= 400 && status < 500 && status !== 429;
    console.error(lasting ? "SOA REFUND CHECK BROKEN, buyer kept out" : "soa refund state not read, buyer let in", paymentId, why(error));
    return { ...found, state: lasting ? "unchecked" : "open" };
  }
}

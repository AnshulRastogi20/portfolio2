import { PACK_UPGRADE, productOf } from "./catalogue.js";
import { why } from "./http.js";
import { countedOf, orderKeyOk, refunded } from "./rules.js";
import { razorpay } from "./services.js";

const readPayment = (keys, id) => razorpay(keys, "GET", `/payments/${encodeURIComponent(id)}`);

async function countedRefunded(keys, payment) {
  const order = await razorpay(keys, "GET", `/orders/${encodeURIComponent(payment.order_id)}`);
  const counted = await Promise.all((countedOf(order) ?? []).map((o) => readPayment(keys, o.payment_id)));
  return counted.some(refunded);
}

/**
 * What a buyer's link opens now. The key must match its product and payment, and the payment must not be fully refunded: access ends with
 * the refund (owner, 24 Dec 2026). While Razorpay is down (no answer, a 5xx, a 429) the buyer is let in and it is logged, because someone
 * who paid must not be locked out by a passing outage. A refusal that will not pass by itself (a wrong key, an unknown payment) keeps the
 * link closed as "unchecked" and is logged as broken: left open, it would switch the refund check off until somebody noticed.
 *
 * A pack upgrade also closes, as "linked", when a purchase that lowered its price was fully refunded. Otherwise somebody could buy all five,
 * upgrade for the least it can cost, refund the five and keep them all in the pack. The buyer then gets the upgrade's money back too.
 */
export async function openOrder(query, keys) {
  const id = query.get("o");
  const paymentId = query.get("p");
  if (!orderKeyOk(id, paymentId, query.get("k"), keys.secret)) return { state: "invalid" };
  const found = { id, paymentId, product: productOf(id), payment: null, test: keys.test };
  try {
    const payment = await readPayment(keys, paymentId);
    if (refunded(payment)) return { ...found, payment, state: "refunded" };
    const linked = id === PACK_UPGRADE && (await countedRefunded(keys, payment));
    return { ...found, payment, state: linked ? "linked" : "open" };
  } catch (error) {
    const status = error?.status ?? 0;
    const lasting = status >= 400 && status < 500 && status !== 429;
    console.error(lasting ? "SOA REFUND CHECK BROKEN, buyer kept out" : "soa refund state not read, buyer let in", paymentId, why(error));
    return { ...found, state: lasting ? "unchecked" : "open" };
  }
}

import { json, readBody, sameOrigin, text, why } from "../../server/pay/http.js";
import { contactFrom, notesOf, orderPath, paymentMatches, purchaseEventId, signatureOk } from "../../server/pay/rules.js";
import { razorpay, razorpayKeys, tellCrm } from "../../server/pay/services.js";

/**
 * The payment window said "paid". Nothing it says is believed: the signature is checked, the order and the payment are read back from
 * Razorpay, the amount and currency must be the catalogue's, and an authorized payment is captured. Then the CRM is told (it records the
 * sale, emails the link and reports it to Meta) and the buyer gets their own link. A buyer whose sale the CRM could not file still gets it:
 * they paid, and the CRM's catch-up files it later. Safe to repeat: the same payment gives the same answer.
 */
export async function POST(request) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const keys = razorpayKeys(request);
  if (!keys) return json({ error: "payments are not set up" }, 503);
  const { body, refuse } = await readBody(request, 2000);
  if (refuse) return refuse;
  const product = text(body.product, 60);
  const orderId = text(body.order_id, 60);
  const paymentId = text(body.payment_id, 60);
  const signature = text(body.signature, 200);
  if (!product || !orderId || !paymentId || !signature) return json({ error: "product, order, payment and signature are required" }, 400);
  if (!signatureOk(orderId, paymentId, signature, keys.secret)) return json({ error: "the payment could not be verified" }, 400);

  let order;
  let payment;
  try {
    const path = `/payments/${encodeURIComponent(paymentId)}`;
    [order, payment] = await Promise.all([razorpay(keys, "GET", `/orders/${encodeURIComponent(orderId)}`), razorpay(keys, "GET", path)]);
    if (!paymentMatches(product, order, payment)) return json({ error: "the payment does not match this product" }, 400);
    if (payment.status === "authorized") {
      try {
        payment = await razorpay(keys, "POST", `${path}/capture`, { amount: payment.amount, currency: payment.currency });
      } catch (error) {
        // Razorpay's own capture (set on the order) may have come first; then it reads as captured and all is well.
        payment = await razorpay(keys, "GET", path);
        if (payment.status !== "captured") throw error;
      }
    }
  } catch (error) {
    console.error("soa verify failed", why(error));
    return json({ error: "could not check the payment, try again" }, 502);
  }

  const filed = await tellCrm({
    ...notesOf(order),
    kind: "soa_payment",
    product_id: product,
    provider: "razorpay",
    order_id: order.id,
    payment_id: payment.id,
    signature,
    amount_minor: payment.amount,
    currency: payment.currency,
    status: payment.status,
    ...contactFrom(payment),
    ip: text(request.headers.get("x-forwarded-for")?.split(",")[0], 64),
    user_agent: text(request.headers.get("user-agent"), 500),
    purchase_event_id: purchaseEventId(payment.id),
    // Pretend money: the CRM checks it with its own test keys and keeps it out of every report (docs/checkout.md).
    ...(keys.test ? { test: true } : {}),
  });
  if (filed !== "recorded") console.error("soa payment not recorded in the CRM", payment.id, filed);
  return json({ ok: true, order: orderPath(product, payment.id, keys.secret) });
}

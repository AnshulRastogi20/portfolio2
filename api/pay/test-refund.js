import { openOrder } from "../../server/pay/access.js";
import { json, why } from "../../server/pay/http.js";
import { razorpay, razorpayKeys } from "../../server/pay/services.js";

/**
 * Gives a pretend payment back, all that is left of it or with `part=add-on` only the add-on's price, to see what closes. Only in the test shop, and only with the order's own link. On the live site
 * there is no such route: a real refund is made in Razorpay, by a person.
 */
export async function POST(request) {
  const keys = razorpayKeys(request);
  if (!keys?.test) return json({ error: "not found" }, 404);
  const query = new URL(request.url).searchParams;
  const order = await openOrder(query, keys);
  if (order.state !== "open" || !order.payment) return json({ state: order.state }, 403);
  const onlyAddOn = query.get("part") === "add-on";
  if (onlyAddOn && (!order.addOn || order.closed)) return json({ error: "there is no add-on to give back" }, 409);
  const amount = onlyAddOn ? order.addOn.minor : order.payment.amount - (order.payment.amount_refunded ?? 0);
  try {
    const refund = await razorpay(keys, "POST", `/payments/${encodeURIComponent(order.paymentId)}/refund`, { amount });
    return json({ refund_id: refund.id, status: refund.status });
  } catch (error) {
    console.error("soa test refund failed", why(error));
    return json({ error: "the refund failed" }, 502);
  }
}

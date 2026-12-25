import { openOrder } from "../../server/pay/access.js";
import { json, why } from "../../server/pay/http.js";
import { razorpay, razorpayKeys } from "../../server/pay/services.js";

/**
 * Gives a pretend payment back in full, to see its link close. Only in the test shop, and only with the order's own link. On the live site
 * there is no such route: a real refund is made in Razorpay, by a person.
 */
export async function POST(request) {
  const keys = razorpayKeys(request);
  if (!keys?.test) return json({ error: "not found" }, 404);
  const order = await openOrder(new URL(request.url).searchParams, keys);
  if (order.state !== "open" || !order.payment) return json({ state: order.state }, 403);
  try {
    const refund = await razorpay(keys, "POST", `/payments/${encodeURIComponent(order.paymentId)}/refund`, { amount: order.payment.amount });
    return json({ refund_id: refund.id, status: refund.status });
  } catch (error) {
    console.error("soa test refund failed", why(error));
    return json({ error: "the refund failed" }, 502);
  }
}

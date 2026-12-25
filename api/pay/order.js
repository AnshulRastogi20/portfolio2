import { currencyFor, onSale, productOf } from "../../server/pay/catalogue.js";
import { json, readBody, sameOrigin, why } from "../../server/pay/http.js";
import { orderNotes } from "../../server/pay/rules.js";
import { razorpay, razorpayKeys, ready } from "../../server/pay/services.js";

/**
 * Makes the Razorpay order. The browser says which product and where the visit came from; the price and the currency are decided here.
 * The key id in the answer is public, the secret never leaves the server.
 */
export async function POST(request) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const { body, refuse } = await readBody(request, 6000);
  if (refuse) return refuse;
  const product = productOf(body.product);
  if (!product) return json({ error: "unknown product" }, 404);
  const keys = razorpayKeys(request);
  if (!onSale(product) && !keys?.test) return json({ error: "not on sale yet" }, 409);
  if (!keys || !ready(request)) return json({ error: "payments are not set up" }, 503);

  const currency = currencyFor(request.headers.get("x-vercel-ip-country"), body.currency, keys.test);
  try {
    const order = await razorpay(keys, "POST", "/orders", {
      amount: product.minor[currency],
      currency,
      receipt: `soa-${Date.now().toString(36)}-${body.product}`.slice(0, 40),
      // Razorpay captures by itself: a buyer whose browser never comes back has still paid, and the CRM's hourly catch-up finds the sale.
      payment: { capture: "automatic", capture_options: { automatic_expiry_period: 12, manual_expiry_period: 7200, refund_speed: "normal" } },
      notes: orderNotes(body.product, body),
    });
    return json({ order_id: order.id, amount: order.amount, currency: order.currency, key_id: keys.id, name: product.name });
  } catch (error) {
    console.error("soa order failed", why(error));
    return json({ error: "could not start the payment" }, 502);
  }
}

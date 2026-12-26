import { openOrder } from "../../server/pay/access.js";
import { json } from "../../server/pay/http.js";
import { bookingAddress, buyerRef, contactFrom } from "../../server/pay/rules.js";
import { razorpayKeys } from "../../server/pay/services.js";

/** What the buyer's own page (/order) shows: their files, and for the call the booking link. A test order gets no booking: that hour is real. */
export async function GET(request) {
  const keys = razorpayKeys(request);
  if (!keys) return json({ error: "orders are not available right now" }, 503);
  const order = await openOrder(new URL(request.url).searchParams, keys);
  if (order.state === "unchecked") return json({ error: "the order could not be checked" }, 503);
  if (order.state !== "open") return json({ state: order.state }, 403);
  const { id, product, paymentId, payment, test } = order;
  return json({
    state: "open",
    product: id,
    name: product.name,
    files: product.files.map((f) => ({ id: f.id, label: f.label, name: f.name })),
    ref: buyerRef(paymentId),
    booking: product.booking && !test ? bookingAddress(product.booking, paymentId, payment && contactFrom(payment).email) : null,
    ...(test ? { test } : {}),
  });
}

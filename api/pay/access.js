import { openOrder } from "../../server/pay/access.js";
import { productOf } from "../../server/pay/catalogue.js";
import { json } from "../../server/pay/http.js";
import { bookingAddress, buyerRef, contactFrom } from "../../server/pay/rules.js";
import { razorpayKeys } from "../../server/pay/services.js";

/**
 * What the buyer's own page (/order) shows: the files of everything this payment bought, for the call the booking link, and the one next offer. A
 * test order gets no booking: that hour is real.
 */
export async function GET(request) {
  const keys = razorpayKeys(request);
  if (!keys) return json({ error: "orders are not available right now" }, 503);
  const order = await openOrder(new URL(request.url).searchParams, keys);
  if (order.state === "unchecked") return json({ error: "the order could not be checked" }, 503);
  if (order.state !== "open") return json({ state: order.state }, 403);
  const { id, product, paymentId, payment, test, items, closed } = order;
  const booking = items.map((item) => productOf(item).booking).find(Boolean);
  return json({
    state: "open",
    product: id,
    items,
    name: order.name,
    files: order.files.map((f) => ({ id: f.id, label: f.label, name: f.name, ...(f.of ? { of: f.of } : {}) })),
    ref: buyerRef(paymentId),
    booking: booking && !test ? bookingAddress(booking, paymentId, payment && contactFrom(payment).email) : null,
    next: product.next && !items.includes(product.next) ? product.next : null,
    ...(closed ? { closed: productOf(closed).name } : {}),
    ...(payment ? {} : { unread: true }),
    ...(test ? { test } : {}),
  });
}

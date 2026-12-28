import { openOrder } from "../../server/pay/access.js";
import { why } from "../../server/pay/http.js";
import { razorpayKeys, signedFile } from "../../server/pay/services.js";

const PRIVATE = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex" };
const say = (message, status) => new Response(message, { status, headers: PRIVATE });

/** One paid file, for a link that is still good: sends the buyer to a private address that works for five minutes. */
export async function GET(request) {
  const keys = razorpayKeys(request);
  if (!keys) return say("Downloads are not available right now. Try again in a few minutes.", 503);
  const query = new URL(request.url).searchParams;
  const order = await openOrder(query, keys);
  if (order.state === "refunded") return say("This order was refunded, so its files are closed.", 403);
  if (order.state === "linked") return say("The pack is closed, because a product that lowered its price was refunded. Email me if you still wait for its money back.", 403);
  if (order.state === "unchecked") return say("Your order could not be checked just now. Nothing is lost: try again later, or email me.", 503);
  if (order.state !== "open") return say("This download link is not valid.", 403);
  if (order.closed && query.get("f")?.startsWith(`${order.closed}.`)) return say("This product was refunded, so its files are closed.", 403);
  const file = order.files.find((f) => f.id === query.get("f"));
  if (!file) return say("There is no such file in this order.", 404);
  try {
    return new Response(null, { status: 302, headers: { ...PRIVATE, Location: await signedFile(file, order.test) } });
  } catch (error) {
    console.error("soa file not served", order.paymentId, why(error));
    return say("The file could not be fetched. Try again in a minute.", 502);
  }
}

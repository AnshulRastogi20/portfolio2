import { json, onLiveSite, why } from "../../server/pay/http.js";
import { razorpay, razorpayKeys } from "../../server/pay/services.js";

/** One answer per mode is kept this long, so nobody can use this address to make the site flood Razorpay. */
const HOLD_MS = 60_000;
const held = {};

/**
 * Does Razorpay accept this address's keys? Asks it to list one order, which makes nothing and moves no money, and says only yes or no
 * with Razorpay's own status (null: no usable keys here, or no answer). Nothing Razorpay sent and no key is ever passed on.
 */
export async function GET(request) {
  const mode = onLiveSite(request) ? "live" : "test";
  const last = held[mode];
  if (last && Date.now() - last.at < HOLD_MS) return last.answer ? json(last.answer) : json({ error: "being checked, ask again in a minute" }, 503);
  // Taken before asking, so visitors arriving together cause one question. A promise is not shared: Workers cannot wait on another visitor's call.
  const mine = (held[mode] = { at: Date.now(), answer: null });

  const keys = razorpayKeys(request);
  let status = null;
  if (keys) {
    try {
      // Infinity: no second try when Razorpay is busy. Buyers need that room more.
      await razorpay(keys, "GET", "/orders?count=1", undefined, Infinity);
      status = 200;
    } catch (error) {
      status = error?.status ?? null;
      console.error("soa key check failed", why(error));
    }
  }
  mine.answer = { mode, accepted: status === 200, status, checked_at: new Date().toISOString() };
  return json(mine.answer);
}

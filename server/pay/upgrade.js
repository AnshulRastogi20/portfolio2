import { openOrder } from "./access.js";
import { CATALOGUE, offerNote, onSale, PACK, PACK_UPGRADE, SINGLES, singlesMinor, upgradeMinor } from "./catalogue.js";
import { countedNote, notesOf, refunded } from "./rules.js";
import { countable, razorpay } from "./services.js";

/**
 * What the holder of an order link pays for the pack, or null when there is no offer. The only place the upgrade's price is decided, for the
 * page and for the order alike. There is an offer only
 *   - while the pack is on sale (always in the test shop);
 *   - for a paid, unrefunded order of one of the five single products that no upgrade has counted before;
 *   - for a buyer who holds no pack.
 * The CRM knows what else the payment's email address bought, and says so only for a link opened from that mailbox (countable in services.js);
 * otherwise this order counts alone. Razorpay is asked again about every one of those payments, because the CRM
 * hears of a refund up to an hour late. The currency is the one the buyer paid in, so the first product and the upgrade add up to the pack.
 *
 * All orders for one upgrade carry the same receipt, named after the oldest purchase it counts. So a paid one is seen even before the CRM has
 * filed it, and two open windows normally get the same order, which can be paid only once. They get two when they count other purchases or
 * answered differently about tracking; if both are paid, the CRM opens an incident to refund one.
 * @param {URLSearchParams} query the order link's own o, p and k, and m when it came from the email
 */
export async function packOffer(query, keys) {
  if (!onSale(CATALOGUE[PACK]) && !keys.test) return null;
  const order = await openOrder(query, keys);
  if (order.state !== "open" || !order.payment || !SINGLES.includes(order.id)) return null;
  const { currency } = order.payment;
  if (currency !== "USD" && currency !== "INR") return null;
  const found = await countable(order.id, order.paymentId, query.get("k"), query.get("m"), keys.test);
  if (!found) return null;

  const paid = async (id) => !refunded(await razorpay(keys, "GET", `/payments/${encodeURIComponent(id)}`));
  for (const id of found.packs) if (await paid(id)) return null;
  const good = await Promise.all(found.basis.map(async (b) => SINGLES.includes(b.product) && (await paid(b.payment_id))));
  const owned = found.basis.filter((_, i) => good[i]);
  if (!owned.some((o) => o.payment_id === order.paymentId)) return null;

  const receipt = `soa-up-${owned[0].payment_id}`;
  const { items } = await razorpay(keys, "GET", `/orders?count=100&receipt=${encodeURIComponent(receipt)}`);
  const made = items.filter((o) => o.receipt === receipt && notesOf(o).offer === offerNote(PACK_UPGRADE));
  if (made.some((o) => o.status === "paid")) return null;

  const ids = owned.map((o) => o.product);
  return {
    currency,
    amount: upgradeMinor(ids, currency),
    usd: upgradeMinor(ids, "USD") / 100,
    pack: CATALOGUE[PACK].minor[currency],
    singles: singlesMinor(ids, currency),
    count: ids.length,
    mailbox: found.mailbox,
    receipt,
    note: countedNote(owned),
    made,
  };
}

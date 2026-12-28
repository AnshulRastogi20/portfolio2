import { inrPrice, productForSale, type OrderId } from "./productsForSale";

/**
 * The refund and call terms, once. The owner's decisions of 24 December 2026: 24 hours for every download, the pack too ("make it 24hrs for
 * all the products"), access ends with the refund, and the call has its own rule. They replace every earlier refund rule. Never say a
 * refunded buyer keeps the files.
 */
export const REFUND_WINDOW = "24 hours";

export const DOWNLOAD_REFUND = `Full refund if you ask within ${REFUND_WINDOW} of paying. Your access ends when you are refunded.`;

/** Either one gives a full refund. */
export const CALL_REFUND_IF = [
  "your setup isn't working by the end of the call or the free follow-up call",
  "you cancel at least 24 hours before the call",
];
export const CALL_NO_REFUND = "No refund if you don't turn up.";
export const CALL_REFUND = `Full refund if ${CALL_REFUND_IF.join(", or if ")}. ${CALL_NO_REFUND}`;

/** The refund rule of one product. */
export const refundLine = (id: OrderId): string => (id === "live-call" ? CALL_REFUND : DOWNLOAD_REFUND);

/**
 * The pack bought as an upgrade (Sight, 26 December 2026). Its 24 hours count from its own payment, and its refund leaves the earlier purchases
 * alone. The other way round they go together: its price was lower because of them. The server closes the pack then (server/pay/access.js), and
 * the CRM asks for the upgrade's refund. The upgrade is always bought later, so its own 24 hours are still open whenever theirs are.
 */
export const UPGRADE_REFUND = `A refund of the pack closes only the pack. If you get a refund for a product that lowered its price, the pack is refunded with it.`;

/**
 * An order with a second product ticked at checkout (Sight, 28 December 2026). Refund the whole payment, or exactly the added product's price:
 * the server closes files by the amount that went back (server/pay/rules.js), and the CRM and the buyer email say the same.
 */
export const ADD_ON_REFUND = "If you added a second product at checkout, you can give back the whole order or only the added product. A refund of the added product closes only that one. A refund of the whole order closes both.";

const call = productForSale("live-call");
/**
 * The owner, 25 December 2026: what a buyer paid for the call comes off SIGHT's price. He set no expiry and no limit, so never write one. The
 * order page and the buyer email say it in the same words. On the invoice it comes off the one-time part, not the monthly support.
 */
export const CALL_CREDIT = `If you later buy SIGHT, the $${call.price} comes off its price. If you paid ${inrPrice(call)} in India, that comes off instead.`;
export const CALL_CREDIT_REFUNDED = "A refunded call gives no credit.";

/** What the kit has not been tested on. It stands in both buy boxes of its page and on its checkout page; the buy bar shows only after the first box. Take it out only after a real test. */
export const REEL_KIT_TESTED = "Tested on Linux only so far. Windows and Mac are not tested yet.";

/** The finish line of the call. "Working" means both. */
export const CALL_WORKING = [
  "It has written a reply to a real message, and you say you would send it.",
  "You corrected it once, opened a new chat, and the correction held.",
];

/** The date on the terms, refund and delivery pages. */
export const TERMS_UPDATED = "28 December 2026";

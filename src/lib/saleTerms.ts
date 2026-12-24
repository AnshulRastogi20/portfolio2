/**
 * The refund and call terms, once. The owner's decisions of 24 December 2026: 24 hours for the four downloads ("make it 24hrs for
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

/** The finish line of the call. "Working" means both. */
export const CALL_WORKING = [
  "It has written a reply to a real message, and you say you would send it.",
  "You corrected it once, opened a new chat, and the correction held.",
];

/** The date on the terms, refund and delivery pages. */
export const TERMS_UPDATED = "24 December 2026";

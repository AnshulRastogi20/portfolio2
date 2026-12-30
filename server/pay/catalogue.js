/**
 * What sightofanshul.com sells, and the only place a price is charged from (owner, 24 Dec 2026: price set "B", GST inside the rupee price).
 * The CRM's growth-intake holds the same ids and prices: change them together (docs/checkout.md).
 *
 * `sellable` turns true only when the owner has accepted the files AND they are in the private bucket. While it is false the order route
 * refuses the product and the site shows no buy button; src/lib/productsForSale.ts must say the same (tested).
 *
 * Files are paths in the private Supabase bucket "paid-products". This repo is public: no paid file is ever committed here.
 *
 * A download is the reviewed file as it is, under its own name, so nobody unpacks or renames anything between the review and the bucket.
 * What each one holds, and its checksum: "The reviewed files" in docs/checkout.md.
 *
 * `addOns` are the products a buyer can tick beside this one before paying, best first, each at its own price and with the one line shown
 * beside the box (owner, 28 Dec 2026). The page shows the first one that is on sale and that this browser has not bought. One per order. Never
 * list the pack, or a product of the pack beside the pack: the buyer would pay twice for the same files.
 * `next` is the one offer on the order page after paying: "business-pack" (at the buyer's own price), one of the CALLS, or nothing. While the pack is
 * not on sale, the call stands in for it (nextOffer).
 *
 * `claudePrompt` says where the buyer finds the prompt to paste into Claude Code: PASTE-INTO-CLAUDE-CODE.md, or the file named there. The product page lists that prompt only for products
 * that have it here, so take it out together with the file.
 */

/**
 * @typedef {"INR" | "USD"} Currency
 * @typedef {{ id: string, name: string, label: string, path: string }} PaidFile
 * @typedef {{ id: string, line: string }} AddOn
 * @typedef {{ name: string, minor: Record<Currency, number>, sellable: boolean, files: PaidFile[], claudePrompt?: string, booking?: string | null, addOns?: AddOn[], next?: string }} Product
 */

/** @type {Record<string, Product>} */
export const CATALOGUE = {
  "ai-product": {
    name: "Build an AI Product Strangers Pay For",
    minor: { USD: 2500, INR: 229900 },
    sellable: true, // owner, 28 Dec 2026: open the finished products
    files: [{ id: "pack", name: "Build-an-AI-Product-pack.zip", label: "The guide and its files", path: "ai-product/v1/Build-an-AI-Product-pack.zip" }],
    next: "business-pack",
    claudePrompt: "the zip, next to START-HERE.md",
  },
  "reel-factory": {
    name: "The Reel Factory",
    minor: { USD: 1900, INR: 169900 },
    sellable: true,
    files: [
      { id: "guide", name: "Reel-Factory.pdf", label: "The guide (PDF)", path: "reel-factory/v1/Reel-Factory.pdf" },
      { id: "kit", name: "reel-factory.zip", label: "The kit", path: "reel-factory/v1/reel-factory.zip" },
    ],
    claudePrompt: "reel-factory.zip, next to brand.json",
    next: "business-pack",
  },
  "comment-to-customer": {
    name: "Comment to Customer",
    minor: { USD: 1500, INR: 139900 },
    sellable: true,
    files: [{ id: "pack", name: "Comment-to-Customer-pack.zip", label: "The guide, the ten flows and the prompts", path: "comment-to-customer/v1/Comment-to-Customer-pack.zip" }],
    next: "business-pack",
    claudePrompt: "the zip, next to START-HERE.md",
  },
  "zero-to-50": {
    name: "Zero to 50 Clicks a Day",
    minor: { USD: 1900, INR: 169900 },
    sellable: true,
    files: [{ id: "guide", name: "Zero-to-50-Clicks-a-Day-pack.zip", label: "The guide and its files", path: "zero-to-50/v1/Zero-to-50-Clicks-a-Day-pack.zip" }],
    claudePrompt: "the zip, in zero-to-50-files",
    next: "business-pack",
  },
  "ads-with-claude": {
    name: "What Is Wrong With My Ads?",
    minor: { USD: 9900, INR: 899900 }, // owner, 28 Dec 2026: $99, the first product people buy. Rupees: Sight's choice, the same as the $99 call
    sellable: true, // test orders at this price passed on 29 Dec 2026 (docs/checkout.md)
    files: [{ id: "guide", name: "What-Is-Wrong-With-My-Ads-kit.zip", label: "The kit", path: "ads-with-claude/v3/What-Is-Wrong-With-My-Ads-kit.zip" }],
    claudePrompt: "the zip, as 5-audit-prompt.md",
    addOns: [{ id: "zero-to-50", line: "Ads bring visitors you pay for. This is how I got unpaid ones from Google, in 42 pages and six files for your own site." }],
    next: "ads-call", // owner, 30 Dec 2026: their first call is about what they just bought
  },
  "business-pack": {
    name: "The All-in-One Business Pack",
    minor: { USD: 7900, INR: 719900 },
    sellable: false, // the zip still holds the old copies: rebuild it from the reviewed files, the ads guide last
    // One zip: the guide, its files, the five products and the free One Chat folder.
    files: [{ id: "pack", name: "the-whole-business-pack.zip", label: "The whole pack", path: "business-pack/v1/the-whole-business-pack.zip" }],
    claudePrompt: "the zip, next to START HERE.html, and one in each product's folder",
    next: "live-call",
  },
  "live-call": {
    name: "First Job Call",
    minor: { USD: 9900, INR: 899900 },
    sellable: true, // booking verified: zero charge there, paid on this site
    // The same folder anybody gets free on /one-chat (docs/one-chat-free.md).
    files: [{ id: "setup", name: "one-chat.zip", label: "The starter setup", path: "one-chat/v1/one-chat.zip" }],
    // The unlisted booking in the owner's Socioverse store: free there, because it is paid here. Null would take the call off sale.
    booking: "https://www.socioverse.io/planet/anshulrastogi/book/live-setup-call",
  },
  // The first ads check, done together, for buyers of ads-with-claude (owner, 30 Dec 2026). No file comes with it: they work from the kit.
  "ads-call": {
    name: "First Ads Call",
    minor: { USD: 9900, INR: 899900 },
    sellable: true,
    files: [],
    // Unlisted and free there as well. Socioverse takes a booked hour off both calls. Two buyers who press Book in the same second,
    // one on each call, could still both get it until its reserve_booking_slot checks across booking types (Sight job 274fab9b).
    booking: "https://www.socioverse.io/planet/anshulrastogi/book/first-ads-call",
  },
};

export const PACK = "business-pack";
/** The one-hour calls: booked after paying, never in the pack. */
export const CALLS = Object.keys(CATALOGUE).filter((id) => CATALOGUE[id].booking !== undefined);
/** The five products sold on their own: what a pack upgrade can count. One Chat is free since 28 Dec 2026, so it is not in the catalogue. */
export const SINGLES = Object.keys(CATALOGUE).filter((id) => id !== PACK && !CALLS.includes(id));

/**
 * The pack for a buyer who owns some of the five (owner, 26 Dec 2026): its price less theirs. It is not in the catalogue because it has no
 * price of its own and nobody can buy it without an order (upgrade.js). It is on sale exactly while the pack is.
 */
export const PACK_UPGRADE = "pack-upgrade";
/** Never cheaper than this, however much they own: the guide comes only in the pack. Sight's choice; the CRM holds the same two numbers. */
const UPGRADE_FLOOR = { USD: 1500, INR: 139900 };
const UPGRADE = { name: "The All-in-One Business Pack (upgrade)", files: CATALOGUE[PACK].files, booking: null, next: CATALOGUE[PACK].next };

/** What the products in `owned` cost on their own. @param {string[]} owned @param {Currency} currency */
export const singlesMinor = (owned, currency) => owned.reduce((sum, id) => sum + CATALOGUE[id].minor[currency], 0);
/** @param {string[]} owned ids of SINGLES, each once @param {Currency} currency */
export const upgradeMinor = (owned, currency) => Math.max(UPGRADE_FLOOR[currency], CATALOGUE[PACK].minor[currency] - singlesMinor(owned, currency));

/** @param {unknown} id */
export const productOf = (id) => {
  if (id === PACK_UPGRADE) return UPGRADE;
  return typeof id === "string" && Object.prototype.hasOwnProperty.call(CATALOGUE, id) ? CATALOGUE[id] : null;
};

/**
 * On sale means the buyer gets everything: a download without files or a call without a booking link is not for sale, whatever the flag says.
 * @param {Product} p
 */
export const onSale = (p) => p.sellable && p.booking !== null && (p.files.length > 0 || Boolean(p.booking));

/** What can be ticked beside this product right now. In the test shop also what is not on sale. @param {Product} p @param {boolean} testing */
export const openAddOns = (p, testing) => (p.addOns ?? []).filter((a) => testing || onSale(CATALOGUE[a.id]));

/**
 * The one offer after paying, or null. A closed pack is never offered, so its buyers see the call until it opens. Never something this order holds, nor a second call.
 * @param {Product} p @param {string[]} items @param {boolean} testing
 */
export const nextOffer = (p, items, testing) => {
  const next = p.next === PACK && !testing && !onSale(CATALOGUE[PACK]) ? "live-call" : p.next;
  const has = CALLS.includes(next) ? items.some((id) => CALLS.includes(id)) : items.includes(next);
  return next && !has ? next : null;
};

/**
 * The New Year discount (owner, 30 Dec 2026): 20% off the ads kit, for visitors who pay in rupees, with one tap on its payment page. An add-on
 * keeps its price. `ends` is the first moment without it: the end of 9 January 2027 in India. The CRM accepts the same price
 * (KIT_NEW_YEAR_INR in growth-intake/soa.ts).
 */
export const NEW_YEAR = { id: "new-year", product: "ads-with-claude", currency: "INR", minor: 719900, name: "New Year discount", off: "20% off", until: "9 January", ends: Date.parse("2027-01-10T00:00:00+05:30") };

/** The discount this product has right now in this currency, or null. The only place that decides it. @param {string} id @param {Currency} currency */
export const discountOn = (id, currency) => (id === NEW_YEAR.product && currency === NEW_YEAR.currency && Date.now() < NEW_YEAR.ends ? NEW_YEAR : null);

/** What an order holds, in words. @param {string[]} ids */
export const namesOf = (ids) => ids.map((id) => productOf(id).name).join(" and ");

/** The order note that names the product, for this site's own checks and the CRM's. @param {string} id */
export const offerNote = (id) => `soa-${id}`;

/** @param {number} minor @param {Currency} currency */
export const priceLabel = (minor, currency) => (currency === "INR" ? `Rs ${(minor / 100).toLocaleString("en-IN")}` : `$${minor / 100}`);

/**
 * India pays in rupees; everyone else, and an unknown country, in dollars. One rule for the price shown and the order made, so the two
 * cannot disagree. A tester may ask for either currency, but only while the site runs on Razorpay test keys, where no money moves.
 * @param {string | null | undefined} country @param {unknown} asked @param {boolean} testing @returns {Currency}
 */
export function currencyFor(country, asked, testing) {
  if (testing && (asked === "INR" || asked === "USD")) return asked;
  return typeof country === "string" && country.toUpperCase() === "IN" ? "INR" : "USD";
}

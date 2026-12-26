/**
 * What sightofanshul.com sells, and the only place a price is charged from (owner, 24 Dec 2026: price set "B", GST inside the rupee price).
 * The CRM's growth-intake holds the same ids and prices: change them together (docs/checkout.md).
 *
 * `sellable` turns true only when the owner has accepted the files AND they are in the private bucket. While it is false the order route
 * refuses the product and the site shows no buy button; src/lib/productsForSale.ts must say the same (tested).
 *
 * Files are paths in the private Supabase bucket "paid-products". This repo is public: no paid file is ever committed here.
 *
 * `claudePrompt` says where the buyer finds the prompt to paste into Claude Code: PASTE-INTO-CLAUDE-CODE.md, or the file named there. The product page lists that prompt only for products
 * that have it here, so take it out together with the file.
 */

const ONE_CHAT_FILES = [{ id: "setup", name: "one-chat.zip", label: "The setup folder", path: "one-chat/v1/one-chat.zip" }];

/**
 * @typedef {"INR" | "USD"} Currency
 * @typedef {{ id: string, name: string, label: string, path: string }} PaidFile
 * @typedef {{ name: string, minor: Record<Currency, number>, sellable: boolean, files: PaidFile[], claudePrompt?: string, booking?: string | null }} Product
 */

/** @type {Record<string, Product>} */
export const CATALOGUE = {
  "one-chat": {
    name: "Run Your Company From One Chat",
    minor: { USD: 1900, INR: 169900 },
    sellable: false, // the film and the page are not approved yet
    files: ONE_CHAT_FILES,
    claudePrompt: "one-chat.zip, in the one-chat folder",
  },
  "ai-product": {
    name: "Build an AI Product Strangers Pay For",
    minor: { USD: 2500, INR: 229900 },
    sellable: false, // six points in the book wait for the owner
    files: [
      { id: "playbook", name: "Build-an-AI-Product-Strangers-Pay-For.pdf", label: "The playbook (PDF)", path: "ai-product/v1/Build-an-AI-Product-Strangers-Pay-For.pdf" },
      { id: "files", name: "playbook-files.zip", label: "The sheets and prompts", path: "ai-product/v1/playbook-files.zip" },
    ],
    claudePrompt: "playbook-files.zip, next to the idea check",
  },
  "reel-factory": {
    name: "The Reel Factory",
    minor: { USD: 1900, INR: 169900 },
    sellable: false, // the kit is still being built
    files: [{ id: "kit", name: "reel-factory.zip", label: "The kit", path: "reel-factory/v1/reel-factory.zip" }],
    claudePrompt: "reel-factory.zip, next to brand.json",
  },
  "comment-to-customer": {
    name: "Comment to Customer",
    minor: { USD: 1500, INR: 139900 },
    sellable: false, // the owner has not accepted the files yet
    files: [
      { id: "playbook", name: "Comment-to-Customer.pdf", label: "The playbook (PDF)", path: "comment-to-customer/v1/1-comment-to-customer-playbook.pdf" },
      { id: "prompt", name: "rewrite-prompt.md", label: "The rewrite prompt", path: "comment-to-customer/v1/2-rewrite-prompt.md" },
      { id: "flows", name: "ten-flows.md", label: "The ten flows", path: "comment-to-customer/v1/3-ten-flows.md" },
      { id: "sources", name: "source-table.csv", label: "The source table", path: "comment-to-customer/v1/4-source-table.csv" },
      { id: "claude", name: "PASTE-INTO-CLAUDE-CODE.md", label: "The Claude Code prompt", path: "comment-to-customer/v1/PASTE-INTO-CLAUDE-CODE.md" },
    ],
    claudePrompt: "a file of its own",
  },
  "zero-to-50": {
    name: "Zero to 50 Clicks a Day",
    minor: { USD: 1900, INR: 169900 },
    sellable: false, // the owner has not accepted the files yet
    files: [{ id: "guide", name: "zero-to-50-clicks-a-day.zip", label: "The guide and its files", path: "zero-to-50/v1/zero-to-50-clicks-a-day.zip" }],
    claudePrompt: "the zip, in zero-to-50-files",
  },
  "ads-with-claude": {
    name: "How I Run My Ads With Claude",
    minor: { USD: 2500, INR: 229900 },
    sellable: false, // the owner has not accepted the files yet
    files: [{ id: "guide", name: "how-i-run-my-ads-with-claude.zip", label: "The guide and its files", path: "ads-with-claude/v1/how-i-run-my-ads-with-claude.zip" }],
    claudePrompt: "the zip, as 5-audit-prompt.md",
  },
  "business-pack": {
    name: "The All-in-One Business Pack",
    minor: { USD: 7900, INR: 719900 },
    sellable: false, // the owner has not accepted the guide or the six products, and The Reel Factory may still change
    // One zip: the guide, its files and the six products. The One Chat film is not in it.
    files: [{ id: "pack", name: "the-whole-business-pack.zip", label: "The whole pack", path: "business-pack/v1/the-whole-business-pack.zip" }],
    claudePrompt: "the zip, next to START HERE.html, and one in each product's folder",
  },
  "live-call": {
    name: "First Job Call",
    minor: { USD: 9900, INR: 899900 },
    sellable: false, // it includes the one-chat files, which wait for the film
    files: ONE_CHAT_FILES,
    // The unlisted booking in the owner's Socioverse store: free there, because it is paid here. Null would take the call off sale.
    booking: "https://www.socioverse.io/planet/anshulrastogi/book/live-setup-call",
  },
};

export const PACK = "business-pack";
/** The six products sold on their own: what a pack upgrade can count. */
export const SINGLES = Object.keys(CATALOGUE).filter((id) => id !== PACK && id !== "live-call");

/**
 * The pack for a buyer who owns some of the six (owner, 26 Dec 2026): its price less theirs. It is not in the catalogue because it has no
 * price of its own and nobody can buy it without an order (upgrade.js). It is on sale exactly while the pack is.
 */
export const PACK_UPGRADE = "pack-upgrade";
/** Never cheaper than this, however much they own: the guide comes only in the pack. Sight's choice; the CRM holds the same two numbers. */
const UPGRADE_FLOOR = { USD: 1500, INR: 139900 };
const UPGRADE = { name: "The All-in-One Business Pack (upgrade)", files: CATALOGUE[PACK].files, booking: null };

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
 * On sale means the buyer gets everything: a call without a booking link is not for sale, whatever the flag says.
 * @param {Product} p
 */
export const onSale = (p) => p.sellable && p.files.length > 0 && p.booking !== null;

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

import { productForSale, rupees, type CallId, type OrderId, type ProductId } from "./productsForSale";
import { ADS_CALL_REFUND, CALL_REFUND } from "./saleTerms";

/** The words for everything on sale. Prices and checkouts live in productsForSale.ts, once. */
export interface CatalogEntry {
  id: ProductId;
  path: string;
  name: string;
  /** One sentence: what the buyer walks away with. */
  line: string;
  /** What is in the box, short enough for a card. */
  inside: string;
  image: { src: string; alt: string; width: number; height: number };
}

/** Free since 28 December 2026 (owner: "Give it free, leads to SIGHT"). Never in a price, a total or an upgrade. */
export const ONE_CHAT = {
  id: "one-chat" as const,
  path: "/one-chat",
  name: "Run Your Company From One Chat",
  line: "I run my companies from one chat. Read one real day of it, then copy the starter folder.",
  inside: "A small starter setup for your own Claude app: my rules, your company, the jobs, and my day to copy",
  image: { src: "/media/anshul-still.webp", alt: "Anshul at his desk, making a point with one hand", width: 1600, height: 900 },
};

export const CATALOG: { [Id in Exclude<ProductId, CallId | "business-pack">]: CatalogEntry & { id: Id } } = {
  "ai-product": {
    id: "ai-product",
    path: "/ai-product",
    name: "Build an AI Product Strangers Pay For",
    line: "You can build things with AI. This is how you sell one to somebody who owes you nothing.",
    inside: "The real story of Trikaal in 47 pages, and five files for your own idea",
    image: { src: "/media/cover-ai-product.webp", alt: "Cover of Build an AI Product Strangers Pay For", width: 700, height: 950 },
  },
  "reel-factory": {
    id: "reel-factory",
    path: "/reel-factory",
    name: "The Reel Factory",
    line: "Type what the reel is about. Get a finished, captioned video, made on your own computer.",
    inside: "The kit for your own computer, with voice, music and captions included, and a 32-page guide",
    image: { src: "/media/kit-cover.webp", alt: "Three frames the kit drew, one in each of its looks", width: 720, height: 424 },
  },
  "comment-to-customer": {
    id: "comment-to-customer",
    path: "/comment-to-customer",
    name: "Comment to Customer",
    line: "Turn a comment on your reel into a conversation, and the conversation into a sale.",
    inside: "Ten message flows, already written, and the method behind them",
    image: { src: "/media/cover-comment.webp", alt: "Cover of Comment to Customer", width: 700, height: 990 },
  },
  "zero-to-50": {
    id: "zero-to-50",
    path: "/zero-to-50",
    name: "Zero to 50 Clicks a Day",
    line: "How one free tool got my small site found on Google, and what I stopped doing.",
    inside: "My year on Google in 42 pages, and six files to try it on your site",
    image: { src: "/media/cover-zero-to-50.webp", alt: "Cover of Zero to 50 Clicks a Day", width: 700, height: 950 },
  },
  "ads-with-claude": {
    id: "ads-with-claude",
    path: "/ads-with-claude",
    name: "What Is Wrong With My Ads?",
    line: "See what your Facebook and Instagram ads really leave you, and the one thing to fix first.",
    inside: "A money sheet, a check to give to Claude, six repair sheets, a stop rule and a 98-page guide",
    image: { src: "/media/cover-campaign-check.webp", alt: "Cover of the guide, What Is Wrong With My Ads?", width: 700, height: 950 },
  },
};

/** One Chat first, then everything sold on its own. */
export const LISTED = [ONE_CHAT, ...Object.values(CATALOG)];

/** The five above, the free One Chat folder and the guide that joins them, in one download (owner, 25 December 2026). */
export const BUSINESS_PACK: CatalogEntry = {
  id: "business-pack",
  path: "/business-pack",
  name: "The All-in-One Business Pack",
  line: "All five products, the free One Chat folder, and a guide to the steps they leave out.",
  inside: "The Missing Pieces, a 41-page guide you only get here, its five files, the five products and the free One Chat folder",
  image: { src: "/media/cover-missing-pieces.webp", alt: "Cover of the guide, The Missing Pieces", width: 700, height: 950 },
};

const singly = Object.values(CATALOG).map((p) => productForSale(p.id));
const singlyUsd = singly.reduce((sum, p) => sum + p.price, 0);
const singlyInr = singly.reduce((sum, p) => sum + p.priceInr, 0);
const pack = productForSale("business-pack");
/** The products bought singly. Worked out from the prices, so it stays true when one changes. The guide is given no value of its own. */
export const SINGLY = { usd: `$${singlyUsd}`, inr: rupees(singlyInr) };
/** Null while the pack is closed: its price is set again before it opens (docs/checkout.md), so no page promises a saving until then. */
export const PACK_SAVING = pack.checkoutUrl === null ? null : `Bought one by one, the five products cost ${SINGLY.usd}, or ${SINGLY.inr} in India. The pack saves you $${singlyUsd - pack.price}, or ${rupees(singlyInr - pack.priceInr)}.`;

export const LIVE_CALL = {
  id: "live-call" as const,
  path: "/live-call",
  name: "First Job Call",
  line: "You share your screen, and we get one job working in your own Claude app: a small starter setup with your company in it. It works whenever you open it and ask.",
  done: "We are done when it writes a reply you would send, and remembers your correction in a new chat.",
  /** Not the 24-hour rule of the downloads. */
  refund: CALL_REFUND,
};

/** For buyers of What Is Wrong With My Ads? (owner, 30 December 2026). Offered on their order page and in their emails, not in the lists of products. */
export const ADS_CALL = {
  id: "ads-call" as const,
  path: "/ads-call",
  name: "First Ads Call",
  line: "One hour, one to one. You share your screen, and we do your first ads check together, with the kit What Is Wrong With My Ads?",
  refund: ADS_CALL_REFUND,
};

export const SIGHT_URL = "https://www.upnrunning.in/sight";

/** The free 15-minute SIGHT call, from a buyer's order page. The tags say what they bought; `ref` is the sale's anonymous code. */
export const sightCallUrl = (product: OrderId, ref: string): string =>
  `${SIGHT_URL}/call?${new URLSearchParams({ utm_source: "sightofanshul", utm_medium: "buyer_page", utm_campaign: `${product.replace(/-/g, "")}_buyer`, utm_content: "order_page", utm_term: ref })}`;

/**
 * SIGHT's price, once for this site. The owner, 25 December 2026: "1 triple 9 plus 400 monthly until we get the first 3 to 5 clients
 * everywhere." He gave a range, so never print a number of places or how many are left. $4,999 is only the price after them, never
 * struck through. upnrunning.in keeps its own copy (sightPrice in the website repo, src/data/offer.ts): change both.
 */
export const SIGHT_PRICE = {
  short: "$1,999 + $400 a month",
  line: "$1,999 for the install, plus $400 a month for support.",
  /**
   * The promise in short, in the words of `promise` and `priceView` in that same offer.ts (the owner, 30 December 2026: "Yes, make it live").
   * It has no minimum on the support: everything is refundable, so nobody could be held to one. What the monthly part buys: only what section 8 of v1-scope.md (sight-runtime docs/client-install) says exists.
   */
  terms: "You pay for the install only after everything we agreed is set up and you're happy. Support means help, updates, and an alert to us if your system goes down, and you can stop it any month. For 90 days from the day you pay, for any reason, you can get back the install fee and every support month you paid. Your own server, database and AI bills go to you directly. The full promise is at upnrunning.in/sight.",
  founding: "This is the founding price, for the first few companies. In return I ask for a case study, a short video testimonial and a reference call. After them the install is $4,999, one time.",
};

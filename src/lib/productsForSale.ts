import type { TrackedProduct } from "@/tracking/track";

export type ProductId = "ai-product" | "reel-factory" | "comment-to-customer" | "zero-to-50" | "ads-with-claude" | "business-pack" | "live-call" | "ads-call";

/** The one-hour calls. A buyer picks a time after paying, and each has its own refund rule (saleTerms.ts). */
export type CallId = "live-call" | "ads-call";
export const CALL_IDS: readonly CallId[] = ["live-call", "ads-call"];
export const isCall = (id: string): id is CallId => (CALL_IDS as readonly string[]).includes(id);

/** The pack for a buyer of single products, at its price less theirs. Only the server knows that price (server/pay/upgrade.js), so it is not in the list below. */
export const PACK_UPGRADE = "pack-upgrade";
/** Everything an order can be for. */
export type OrderId = ProductId | typeof PACK_UPGRADE;

/**
 * What is sold on this site. Ids are the product routes; the server Purchase uses the same ids (docs/tracking/server-purchase.md).
 *
 * `checkoutUrl` is "/buy/<id>", this site's own checkout, and stays null until the product can be delivered: while it is null <BuyLink>
 * renders nothing. It is set together with `sellable` in server/pay/catalogue.js, which holds what is charged (tested, docs/checkout.md).
 * `price` is the list price in dollars, for the statistics. Show a price with <Price>: it is the one the visitor will pay.
 */
export interface ProductForSale extends TrackedProduct {
  id: ProductId;
  /** What a buyer in India pays, in rupees, GST included. `price` is what everyone else pays, in dollars. */
  priceInr: number;
  checkoutUrl: string | null;
}

export const PRODUCTS_FOR_SALE: ProductForSale[] = [
  { id: "ai-product", name: "Build an AI Product Strangers Pay For", price: 25, priceInr: 2299, checkoutUrl: "/buy/ai-product" },
  { id: "reel-factory", name: "The Reel Factory", price: 19, priceInr: 1699, checkoutUrl: "/buy/reel-factory" },
  { id: "comment-to-customer", name: "Comment to Customer", price: 15, priceInr: 1399, checkoutUrl: "/buy/comment-to-customer" },
  { id: "zero-to-50", name: "Zero to 50 Clicks a Day", price: 19, priceInr: 1699, checkoutUrl: "/buy/zero-to-50" },
  { id: "ads-with-claude", name: "What Is Wrong With My Ads?", price: 99, priceInr: 8999, checkoutUrl: "/buy/ads-with-claude" },
  { id: "business-pack", name: "The All-in-One Business Pack", price: 79, priceInr: 7199, checkoutUrl: null },
  { id: "live-call", name: "First Job Call", price: 99, priceInr: 8999, checkoutUrl: "/buy/live-call" },
  { id: "ads-call", name: "First Ads Call", price: 99, priceInr: 8999, checkoutUrl: "/buy/ads-call" },
];

export const productForSale = (id: ProductId): ProductForSale => PRODUCTS_FOR_SALE.find((p) => p.id === id)!;

/** True once anything can really be bought. The pages that say "payment is not open yet" read this, so they cannot go stale. */
export const PAYMENT_OPEN = PRODUCTS_FOR_SALE.some((p) => p.checkoutUrl);

export const rupees = (amount: number): string => `Rs ${amount.toLocaleString("en-IN")}`;
export const inrPrice = (p: ProductForSale): string => rupees(p.priceInr);

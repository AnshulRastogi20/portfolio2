import type { TrackedProduct } from "@/tracking/track";

export type ProductId = "one-chat" | "ai-product" | "reel-factory" | "comment-to-customer" | "zero-to-50" | "ads-with-claude" | "business-pack" | "live-call";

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
  /**
   * Set on everything that includes the film of the day. While it is true the product has no checkout, whatever checkoutUrl says, and its
   * page says the film is not finished. Remove it only when the film is shot and in the download.
   */
  waitsForFilm?: true;
}

/** Nothing is sold before all of it exists. */
export const withoutUnfinished = (list: ProductForSale[]): ProductForSale[] => list.map((p) => (p.waitsForFilm ? { ...p, checkoutUrl: null } : p));

export const PRODUCTS_FOR_SALE: ProductForSale[] = withoutUnfinished([
  { id: "one-chat", name: "Run Your Company From One Chat", price: 19, priceInr: 1699, checkoutUrl: null, waitsForFilm: true },
  { id: "ai-product", name: "Build an AI Product Strangers Pay For", price: 25, priceInr: 2299, checkoutUrl: null },
  { id: "reel-factory", name: "The Reel Factory", price: 19, priceInr: 1699, checkoutUrl: null },
  { id: "comment-to-customer", name: "Comment to Customer", price: 15, priceInr: 1399, checkoutUrl: null },
  { id: "zero-to-50", name: "Zero to 50 Clicks a Day", price: 19, priceInr: 1699, checkoutUrl: null },
  { id: "ads-with-claude", name: "How I Run My Ads With Claude", price: 25, priceInr: 2299, checkoutUrl: null },
  { id: "business-pack", name: "The All-in-One Business Pack", price: 79, priceInr: 7199, checkoutUrl: null },
  { id: "live-call", name: "First Job Call", price: 99, priceInr: 8999, checkoutUrl: null, waitsForFilm: true },
]);

export const productForSale = (id: ProductId): ProductForSale => PRODUCTS_FOR_SALE.find((p) => p.id === id)!;

/** True once anything can really be bought. The pages that say "payment is not open yet" read this, so they cannot go stale. */
export const PAYMENT_OPEN = PRODUCTS_FOR_SALE.some((p) => p.checkoutUrl);

export const rupees = (amount: number): string => `Rs ${amount.toLocaleString("en-IN")}`;
export const inrPrice = (p: ProductForSale): string => rupees(p.priceInr);

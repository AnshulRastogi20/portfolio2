import type { TrackedProduct } from "@/tracking/track";
import { CALL_REFUND, DOWNLOAD_REFUND } from "./saleTerms";

export type ProductId = "one-chat" | "ai-product" | "reel-factory" | "comment-to-customer" | "live-call";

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
  { id: "live-call", name: "First Job Call", price: 99, priceInr: 8999, checkoutUrl: null, waitsForFilm: true },
]);

export const productForSale = (id: ProductId): ProductForSale => PRODUCTS_FOR_SALE.find((p) => p.id === id)!;

/** True once anything can really be bought. The pages that say "payment is not open yet" read this, so they cannot go stale. */
export const PAYMENT_OPEN = PRODUCTS_FOR_SALE.some((p) => p.checkoutUrl);

export const inrPrice = (p: ProductForSale): string => `Rs ${p.priceInr.toLocaleString("en-IN")}`;

/** The refund rule of one product, in the words of saleTerms.ts. */
export const refundLine = (id: ProductId): string => (id === "live-call" ? CALL_REFUND : DOWNLOAD_REFUND);

import type { TrackedProduct } from "@/tracking/track";

export type ProductId = "one-chat" | "ai-product" | "reel-factory" | "comment-to-customer" | "live-call";

/**
 * What is sold on this site. Ids are the product routes; the server Purchase uses the same ids (docs/tracking/server-purchase.md).
 *
 * `checkoutUrl` is the product's page in the owner's Socioverse store. It stays null until that checkout works, and while it is null
 * <BuyLink> renders nothing: there is never a buy button that cannot finish a sale.
 */
export interface ProductForSale extends TrackedProduct {
  id: ProductId;
  checkoutUrl: string | null;
}

export const PRODUCTS_FOR_SALE: ProductForSale[] = [
  { id: "one-chat", name: "Run Your Company From One Chat", price: 19, checkoutUrl: null },
  { id: "ai-product", name: "Build an AI Product Strangers Pay For", price: 25, checkoutUrl: null },
  { id: "reel-factory", name: "The Reel Factory", price: 19, checkoutUrl: null },
  { id: "comment-to-customer", name: "Comment to Customer", price: 15, checkoutUrl: null },
  { id: "live-call", name: "Live setup call", price: 99, checkoutUrl: null },
];

export const productForSale = (id: ProductId): ProductForSale => PRODUCTS_FOR_SALE.find((p) => p.id === id)!;

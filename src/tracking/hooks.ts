import { useEffect } from "react";
import { productForSale, type ProductId } from "@/lib/productsForSale";
import { trackProductView, whenTracking } from "./track";

/** Put this in a product page. One product_view (Meta: ViewContent) per visit to the page. */
export function useProductView(id: ProductId) {
  useEffect(() => whenTracking(() => trackProductView(productForSale(id))), [id]);
}

export const ASK_AGAIN = "soa:ask-again";
/** Clears the visitor's choice and shows the question again. The privacy page has the button. */
export const askAgain = () => window.dispatchEvent(new Event(ASK_AGAIN));

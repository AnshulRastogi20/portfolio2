import type { AnchorHTMLAttributes } from "react";
import { productForSale, type ProductId } from "@/lib/productsForSale";

interface Props extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  product: ProductId;
}

/** The buy button. Renders nothing until the product has a working checkout. The ad tags are added at the click (clicks.ts). */
export const BuyLink = ({ product, children, ...rest }: Props) => {
  const { checkoutUrl } = productForSale(product);
  if (!checkoutUrl) return null;
  return (
    <a {...rest} href={checkoutUrl} data-checkout={product}>
      {children}
    </a>
  );
};

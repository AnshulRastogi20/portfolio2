import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import { toast } from "sonner";
import { buyPath, useAddOn, useBuyAddress, useCheckout, useDiscount, useOffers } from "@/lib/checkout";
import { productForSale, type ProductId } from "@/lib/productsForSale";

interface Props extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  product: ProductId;
}

/**
 * The buy button: opens the payment window on the page it is on. Renders nothing until the product can be bought. /buy/<id> is the same
 * checkout as a page of its own: a new tab opens it, and it takes over when a payment is already there or could not be confirmed. A product with
 * something to add, or a discount to apply, goes there once the prices are loaded, because that is where both are; the opened checkout is then counted there and not here.
 * A click before that opens the window for the product alone, at its own price.
 */
export const BuyLink = ({ product, children, onClick, ...rest }: Props) => {
  const checkoutUrl = useBuyAddress(product);
  const addOn = useAddOn(product);
  const discount = useDiscount(product);
  const choices = Boolean(addOn || discount);
  const { pay, busy, kept } = useCheckout(product, {
    failed: () => toast.error("The payment did not go through. If money left your account, email me before you try again."),
    unconfirmed: () => window.location.assign(buyPath(product)),
  });
  if (!checkoutUrl) return null;
  const buy = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    const elsewhere = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !checkoutUrl.startsWith("/");
    if (e.defaultPrevented || elsewhere || kept || choices) return;
    e.preventDefault();
    if (!busy) void pay();
  };
  return (
    <a {...rest} href={checkoutUrl} data-checkout={choices ? undefined : product} aria-busy={busy} onClick={buy}>
      {children}
    </a>
  );
};

/** The price this visitor pays: rupees in India, dollars elsewhere, the same as in the payment window. Holds its place until it is known. */
export const Price = ({ product, className }: { product: ProductId; className?: string }) => {
  const { offers, failed } = useOffers();
  const known = offers?.[product]?.price;
  return (
    <Held until={Boolean(known) || failed} className={className}>
      {known ?? `$${productForSale(product).price}`}
    </Held>
  );
};

/** Words with an amount in them that is not a product's price: `inr` for a visitor who pays in rupees, `usd` for everybody else. */
export const ByCurrency = ({ usd, inr, className }: { usd: ReactNode; inr: ReactNode; className?: string }) => {
  const { currency, failed } = useOffers();
  return (
    <Held until={currency !== null || failed} className={className}>
      {currency === "INR" ? inr : usd}
    </Held>
  );
};

/** Keeps its place on the page and shows nothing until then. Without JavaScript it always shows (index.css). */
const Held = ({ until, className = "", children }: { until: boolean; className?: string; children: ReactNode }) => (
  <span className={until ? className || undefined : `price-wait ${className}`} style={until ? undefined : { visibility: "hidden" }}>
    {children}
  </span>
);

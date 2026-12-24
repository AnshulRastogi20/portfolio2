import { useEffect, useRef, useState, type ReactNode } from "react";
import { BuyLink } from "@/tracking";
import { productForSale, type ProductId } from "@/lib/productsForSale";
import { SignupForm } from "./SignupForm";

export const priceOf = (id: ProductId) => `$${productForSale(id).price}`;
export const isOpen = (id: ProductId) => productForSale(id).checkoutUrl !== null;

/**
 * The one action of a product page. With a working checkout it buys. Without one it goes to the "tell me" form at #get, so there is
 * never a button that promises a purchase and cannot make it.
 */
export const BuyButton = ({ product, className = "", children }: { product: ProductId; className?: string; children?: ReactNode }) =>
  isOpen(product) ? (
    <BuyLink product={product} className={`btn btn-main ${className}`}>
      {children ?? `Get it for ${priceOf(product)}`}
    </BuyLink>
  ) : (
    <a href="#get" className={`btn btn-main ${className}`}>
      Tell me when it opens
    </a>
  );

/** The buying point itself: the button, or the form that stands in for it. */
export const BuyPoint = ({ product, children }: { product: ProductId; children?: ReactNode }) =>
  isOpen(product) ? (
    <BuyLink product={product} className="btn btn-main w-full">
      {children ?? `Get it for ${priceOf(product)}`}
    </BuyLink>
  ) : (
    <SignupForm context={`product:${product}`} ctaLabel="Tell me when it opens" label="It is not on sale yet. Leave your email:" />
  );

/** Name, price and the button, once the first one has scrolled away. Gone again while the buying point is on screen. */
export const StickyBuy = ({ product, name, after }: { product: ProductId; name: string; after: string }) => {
  const [show, setShow] = useState(false);
  const seen = useRef({ first: true, get: false });
  useEffect(() => {
    const first = document.getElementById(after);
    const get = document.getElementById("get");
    if (!first || !get) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.current[e.target === get ? "get" : "first"] = e.isIntersecting;
      setShow(!seen.current.first && !seen.current.get);
    });
    io.observe(first);
    io.observe(get);
    return () => io.disconnect();
  }, [after]);
  return (
    <div
      data-place="buy bar"
      // Hidden from the keyboard and screen readers as well while it is off screen.
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] transition-[transform,visibility] duration-300 ${show ? "visible translate-y-0" : "invisible translate-y-full"}`}
    >
      <div className="wrap flex items-center justify-between gap-4 py-3">
        <p className="min-w-0 leading-tight">
          <span className="hidden font-medium sm:block">{name}</span>
          <span className="font-display text-xl font-semibold">{priceOf(product)}</span>
        </p>
        <BuyButton product={product} className="btn-sm" />
      </div>
    </div>
  );
};

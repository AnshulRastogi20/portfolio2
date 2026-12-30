import { useEffect, useRef, useState, type ReactNode } from "react";
import { BuyLink, Price as VisitorPrice } from "@/tracking";
import { useBuyAddress } from "@/lib/checkout";
import { productForSale, type ProductId } from "@/lib/productsForSale";
import { SignupForm } from "./SignupForm";
import { BtnArrow } from "./motion";

/** The price as text. One Chat is listed among the products and costs nothing. */
export const priceOf = (id: ProductId | "one-chat") => (id === "one-chat" ? "Free" : `$${productForSale(id).price}`);
/** The same in the visitor's own currency. */
export const PriceTag = ({ id }: { id: ProductId | "one-chat" }) => (id === "one-chat" ? <>{priceOf(id)}</> : <VisitorPrice product={id} />);
/** Under the price of a listed product that cannot be bought yet, so a price never reads as an offer. Nothing for one on sale. */
export const NotOnSale = ({ id }: { id: ProductId | "one-chat" }) =>
  id === "one-chat" || productForSale(id).checkoutUrl ? null : <span className="mt-2 block font-sans text-base font-semibold">Not on sale yet</span>;
const useIsOpen =(id: ProductId) => useBuyAddress(id) !== null;

/** A buy button names the amount the payment window will show: rupees in India, dollars elsewhere. */
const GetItFor = ({ product, say = "Get it for" }: { product: ProductId; say?: string }) => (
  <span>
    {say} <VisitorPrice product={product} />
  </span>
);

/**
 * The one action of a product page. With a working checkout it buys. Without one it goes to the "tell me" form at #get, so there is
 * never a button that promises a purchase and cannot make it.
 */
export const BuyButton = ({ product, className = "", arrow = false, children }: { product: ProductId; className?: string; arrow?: boolean; children?: ReactNode }) =>
  useIsOpen(product) ? (
    <BuyLink product={product} className={`btn btn-main ${className}`}>
      {children ?? <GetItFor product={product} />} {arrow && <BtnArrow />}
    </BuyLink>
  ) : (
    <a href="#get" className={`btn btn-main ${className}`}>
      Tell me when it opens {arrow && <BtnArrow />}
    </a>
  );

/** The buying point itself: the button, or the form that stands in for it. */
export const BuyPoint = ({ product, say }: { product: ProductId; say?: string }) =>
  useIsOpen(product) ? (
    <BuyLink product={product} className="btn btn-main w-full">
      <GetItFor product={product} say={say} />
    </BuyLink>
  ) : (
    <SignupForm context={`product:${product}`} ctaLabel="Tell me when it opens" label="It is not on sale yet. Leave your email:" />
  );

/** Name, price and the button, once the first one has scrolled away. Gone again while the buying point or the footer is on screen. */
export const StickyBuy = ({ product, name, after }: { product: ProductId; name: string; after: string }) => {
  const open = useIsOpen(product);
  const [show, setShow] = useState(false);
  const seen = useRef({ first: true, get: false, foot: false });
  useEffect(() => {
    const first = document.getElementById(after);
    const get = document.getElementById("get");
    const foot = document.querySelector("footer");
    if (!first || !get) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.current[e.target === get ? "get" : e.target === foot ? "foot" : "first"] = e.isIntersecting;
      setShow(!seen.current.first && !seen.current.get && !seen.current.foot);
    });
    io.observe(first);
    io.observe(get);
    if (foot) io.observe(foot);
    return () => io.disconnect();
  }, [after]);
  return (
    <div
      data-place="buy bar"
      // Hidden from the keyboard and screen readers as well while it is off screen.
      className={`fixed inset-x-3 bottom-3 z-30 mx-auto max-w-[720px] rounded-full bg-background shadow-[0_16px_48px_-12px_hsl(30_30%_8%/0.5)] transition-[transform,visibility] duration-500 [transition-timing-function:var(--ease)] ${show ? "visible translate-y-0" : "invisible translate-y-[150%]"}`}
    >
      <div className="flex items-center justify-between gap-4 py-2 pl-6 pr-2">
        <p className="min-w-0 leading-tight">
          <span className="hidden font-medium sm:block">{name}</span>
          <span className="font-display text-xl font-semibold"><PriceTag id={product} /></span>
        </p>
        <BuyButton product={product} className="btn-sm" />
      </div>
    </div>
  );
};

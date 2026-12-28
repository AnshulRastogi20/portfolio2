import { useEffect, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { SellerEmail } from "@/components/PolicyPage";
import { openOrder, upgradeFrom, useBuyAddress, useCheckout, useOffers, usePackOffer } from "@/lib/checkout";
import { PACK_UPGRADE, PRODUCTS_FOR_SALE, type OrderId, type ProductForSale } from "@/lib/productsForSale";
import { REEL_KIT_TESTED, refundLine, UPGRADE_REFUND } from "@/lib/saleTerms";
import { Price } from "@/tracking";
import { trackCheckoutOpened, type TrackedProduct } from "@/tracking/track";
import NotFound from "./NotFound";

/**
 * One product's checkout as a page of its own. The buy buttons open the payment window where they are; this page is for a new tab, for a
 * payment that is already there, and for one that could not be confirmed.
 */
const Buy = () => {
  const { id } = useParams();
  const product = PRODUCTS_FOR_SALE.find((p) => p.id === id);
  if (id === PACK_UPGRADE) return <Upgrade />;
  return product ? <Listed key={product.id} product={product} /> : <NotFound />;
};

const Listed = ({ product }: { product: ProductForSale }) => {
  const { offers, failed } = useOffers();
  const address = useBuyAddress(product.id);
  return (
    <Checkout
      id={product.id}
      product={product}
      price={<Price product={product.id} />}
      open={Boolean(address && offers?.[product.id]?.open)}
      closed={failed ? "The price could not be loaded. Reload the page in a minute." : offers && "This is not on sale yet."}
    >
      {product.id === "reel-factory" && <p className="mt-3 text-muted-foreground">{REEL_KIT_TESTED}</p>}
    </Checkout>
  );
};

/** The pack at a buyer's own price. The order page keeps their order link for this page; without one there is nothing to sell here. */
const Upgrade = () => {
  const [from] = useState(upgradeFrom);
  const { offer, loading, failed } = usePackOffer(from);
  return (
    <Checkout
      id={PACK_UPGRADE}
      product={{ id: PACK_UPGRADE, name: "The rest of the pack", price: offer?.usd ?? 0 }}
      price={offer?.price}
      open={offer !== null}
      closed={
        failed
          ? "The price could not be loaded. Reload the page in a minute."
          : !loading && (from ? "There is no pack price for your order right now." : "Open this from your order page. The link to it is in the email you got when you bought.")
      }
      from={from}
    >
      <p className="mt-3 text-muted-foreground">
        {UPGRADE_REFUND}
      </p>
    </Checkout>
  );
};

const LINES: Partial<Record<string, string>> = {
  starting: "Opening the payment window.",
  checking: "Checking your payment.",
  failed: "The payment did not go through. If money left your account, email me before you try again.",
};

interface CheckoutProps {
  id: OrderId;
  product: TrackedProduct;
  price: ReactNode;
  open: boolean;
  /** What stands in place of the button while it is not open. */
  closed: ReactNode;
  from?: string | null;
  /** More terms, under the refund rule. */
  children?: ReactNode;
}

const Checkout = ({ id, product, price, open, closed, from, children }: CheckoutProps) => {
  const { state, busy, kept, pay, recheck, forget } = useCheckout(id, {}, from);
  const line = LINES[state];

  useEffect(() => {
    document.title = `${product.name} | Sight of Anshul`;
  }, [product.name]);

  return (
    <section className="mx-auto max-w-[44rem] px-5 pb-24 pt-10 sm:px-8 md:pb-36 md:pt-16" id="buy">
      <h1 className="t-title mb-5">{product.name}</h1>
      <p className="mb-9 min-h-[1.5em] font-display text-5xl font-semibold tabular-nums">{price}</p>

      {kept?.order ? (
        <>
          <p className="mb-5">You already bought this in this browser.</p>
          <div className="flex flex-wrap items-center gap-5">
            <button type="button" className="btn btn-main" onClick={() => openOrder(kept.order!)}>Open my order</button>
            {open && (
              <button type="button" onClick={forget} className="link text-sm">
                Buy it again
              </button>
            )}
          </div>
        </>
      ) : kept ? (
        <>
          <p className="mb-5">Your payment is not confirmed yet. Check it again in a minute. Don't pay twice.</p>
          <button type="button" className="btn btn-main" disabled={busy} onClick={recheck}>Check my payment</button>
          <p className="mt-5 text-muted-foreground">
            Still stuck? Email <SellerEmail /> with this
            payment id: <span className="select-all break-all font-mono text-foreground">{kept.r.razorpay_payment_id}</span>
          </p>
        </>
      ) : open ? (
        <button
          type="button"
          className="btn btn-main"
          disabled={busy}
          data-no-track
          onClick={() => {
            trackCheckoutOpened(product, "checkout page");
            void pay();
          }}
        >
          <span>
            Pay {price}
          </span>
        </button>
      ) : (
        closed && <p>{closed}</p>
      )}

      <p role="status" aria-live="polite" className={line ? "mt-5" : "sr-only"}>{line}</p>

      <p className="mt-10 border-t border-border pt-6 text-muted-foreground">{refundLine(id)}</p>
      {children}
      {open && (
        <p className="mt-3 text-sm text-muted-foreground">
          One payment, no subscription. <Link to="/terms" className="link">Terms</Link> and{" "}
          <Link to="/refund-policy" className="link">refunds</Link>.
        </p>
      )}
    </section>
  );
};

export default Buy;

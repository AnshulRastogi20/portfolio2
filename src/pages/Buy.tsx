import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { SellerEmail } from "@/components/PolicyPage";
import { TestShopNote } from "@/components/TestShopNote";
import { openOrder, useBuyAddress, useCheckout, useOffers } from "@/lib/checkout";
import { PRODUCTS_FOR_SALE, type ProductForSale } from "@/lib/productsForSale";
import { refundLine } from "@/lib/saleTerms";
import { Price } from "@/tracking";
import { trackCheckoutOpened } from "@/tracking/track";
import NotFound from "./NotFound";

/**
 * One product's checkout as a page of its own. The buy buttons open the payment window where they are; this page is for a new tab, for a
 * payment that is already there, and for one that could not be confirmed.
 */
const Buy = () => {
  const { id } = useParams();
  const product = PRODUCTS_FOR_SALE.find((p) => p.id === id);
  return product ? <Checkout key={product.id} product={product} /> : <NotFound />;
};

const LINES: Partial<Record<string, string>> = {
  starting: "Opening the payment window.",
  checking: "Checking your payment.",
  failed: "The payment did not go through. If money left your account, email me before you try again.",
};

const Checkout = ({ product }: { product: ProductForSale }) => {
  const { offers, test, failed } = useOffers();
  const { state, busy, kept, pay, recheck, forget } = useCheckout(product.id);
  const address = useBuyAddress(product.id);
  const open = Boolean(address && offers?.[product.id]?.open);
  const line = LINES[state];

  useEffect(() => {
    document.title = `${product.name} | Sight of Anshul`;
  }, [product.name]);

  return (
    <section className="mx-auto max-w-[44rem] px-5 pb-24 pt-10 sm:px-8 md:pb-36 md:pt-16" id="buy">
      {test && <TestShopNote />}
      <h1 className="t-title mb-5">{product.name}</h1>
      <Price product={product.id} className="mb-9 block font-display text-5xl font-semibold tabular-nums" />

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
            Pay <Price product={product.id} />
          </span>
        </button>
      ) : failed ? (
        <p>The price could not be loaded. Reload the page in a minute.</p>
      ) : (
        offers && <p>This is not on sale yet.</p>
      )}

      <p role="status" aria-live="polite" className={line ? "mt-5" : "sr-only"}>{line}</p>

      <p className="mt-10 border-t border-border pt-6 text-muted-foreground">{refundLine(product.id)}</p>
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

import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { SellerEmail } from "@/components/PolicyPage";
import { Button } from "@/components/ui/button";
import { openOrder, useCheckout, useOffers } from "@/lib/checkout";
import { PRODUCTS_FOR_SALE, refundLine, type ProductForSale } from "@/lib/productsForSale";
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
  const { offers, failed } = useOffers();
  const { state, busy, kept, pay, recheck, forget } = useCheckout(product.id);
  const open = Boolean(product.checkoutUrl && offers?.[product.id]?.open);
  const line = LINES[state];

  useEffect(() => {
    document.title = `${product.name} · Sight of Anshul`;
  }, [product.name]);

  return (
    <section className="container max-w-xl py-20" id="buy">
      <h1 className="mb-4 font-display text-4xl font-semibold leading-tight md:text-5xl">{product.name}</h1>
      <Price product={product.id} className="mb-8 block font-display text-3xl font-semibold" />

      {kept?.order ? (
        <>
          <p className="mb-5">You already bought this in this browser.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Button size="lg" onClick={() => openOrder(kept.order!)}>Open my order</Button>
            {open && (
              <button type="button" onClick={forget} className="text-sm underline underline-offset-4">
                Buy it again
              </button>
            )}
          </div>
        </>
      ) : kept ? (
        <>
          <p className="mb-5">Your payment is not confirmed yet. Check it again in a minute. Don't pay twice.</p>
          <Button size="lg" disabled={busy} onClick={recheck}>Check my payment</Button>
          <p className="mt-5 text-muted-foreground">
            Still stuck? Email <SellerEmail /> with this
            payment id: <span className="select-all break-all font-mono text-foreground">{kept.r.razorpay_payment_id}</span>
          </p>
        </>
      ) : open ? (
        <Button
          size="lg"
          disabled={busy}
          data-no-track
          onClick={() => {
            trackCheckoutOpened(product, "checkout page");
            void pay();
          }}
        >
          Pay <Price product={product.id} />
        </Button>
      ) : failed ? (
        <p>The price could not be loaded. Reload the page in a minute.</p>
      ) : (
        offers && <p>This is not on sale yet.</p>
      )}

      <p role="status" aria-live="polite" className={line ? "mt-5" : "sr-only"}>{line}</p>

      <p className="mt-10 border-t border-border pt-6 text-muted-foreground">{refundLine(product.id)}</p>
      {open && (
        <p className="mt-3 text-sm text-muted-foreground">
          One payment, no subscription. <Link to="/terms" className="underline underline-offset-4">Terms</Link> and{" "}
          <Link to="/refund-policy" className="underline underline-offset-4">refunds</Link>.
        </p>
      )}
    </section>
  );
};

export default Buy;

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { SellerEmail } from "@/components/PolicyPage";
import { openOrder, upgradeFrom, useAddOn, useBuyAddress, useCheckout, useDiscount, useOffers, usePackOffer, type AddOn, type Discount } from "@/lib/checkout";
import { PACK_UPGRADE, PRODUCTS_FOR_SALE, type OrderId, type ProductForSale } from "@/lib/productsForSale";
import { ADD_ON_REFUND, REEL_KIT_TESTED, refundLine, UPGRADE_REFUND } from "@/lib/saleTerms";
import { Price } from "@/tracking";
import { trackCheckoutOpened, trackDiscount, type TrackedProduct } from "@/tracking/track";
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
  const addOn = useAddOn(product.id);
  const discount = useDiscount(product.id);
  return (
    <Checkout
      id={product.id}
      product={product}
      price={<Price product={product.id} />}
      addOn={addOn}
      discount={discount}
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
  /** What can be ticked before paying. */
  addOn?: AddOn | null;
  /** What this visitor can take off with one tap. */
  discount?: Discount | null;
  /** More terms, under the refund rule. */
  children?: ReactNode;
}

/** One more product in the same payment. The box is never ticked for the buyer, and the total under it is always what will be charged. */
const AddOnBox = ({ addOn, total, ticked, busy, onTick }: { addOn: AddOn; total: ReactNode; ticked: boolean; busy: boolean; onTick: (on: boolean) => void }) => (
  <div className="mb-8" data-place="add-on">
    <label className="flex cursor-pointer items-start gap-4 rounded-2xl bg-paper p-5 sm:p-6">
      <input type="checkbox" checked={ticked} disabled={busy} onChange={(e) => onTick(e.target.checked)} className="mt-0.5 h-6 w-6 shrink-0 cursor-pointer accent-foreground" />
      <span className="min-w-0">
        <span className="flex flex-wrap justify-between gap-x-4 font-semibold">
          <span>Add {addOn.name}</span>
          <span className="tabular-nums">+ {addOn.price}</span>
        </span>
        <span className="mt-1 block text-muted-foreground">{addOn.line}</span>
      </span>
    </label>
    <p className="mt-5 flex justify-between gap-4 px-5 text-lg font-semibold sm:px-6" aria-live="polite">
      <span>Total</span>
      <span className="tabular-nums">{total}</span>
    </p>
  </div>
);

/** A discount on one row. Nothing to type, never applied for the buyer, and it can be taken off again. */
const DiscountRow = ({ discount, applied, busy, onApply }: { discount: Discount; applied: boolean; busy: boolean; onApply: (on: boolean) => void }) => (
  <div className="mb-4 flex items-center justify-between gap-4 rounded-2xl bg-paper p-5 sm:p-6" data-place="discount">
    <p className="min-w-0" role="status">
      <span className="block font-semibold">{applied ? `${discount.name} applied` : `${discount.name}, ${discount.off}`}</span>
      <span className="block text-muted-foreground">Until {discount.until}</span>
    </p>
    <button type="button" className={`btn btn-sm shrink-0 ${applied ? "btn-line" : "btn-main"}`} disabled={busy} data-no-track aria-label={`${applied ? "Remove" : "Apply"} the ${discount.name}`} onClick={() => onApply(!applied)}>
      {applied ? "Remove" : "Apply"}
    </button>
  </div>
);

const Checkout = ({ id, product, price: full, open, closed, from, addOn = null, discount: offered = null, children }: CheckoutProps) => {
  const [applied, setApplied] = useState(false);
  const [gone, setGone] = useState(false);
  const { state, busy, kept, pay, recheck, forget } = useCheckout(id, { discountGone: () => setGone(true) }, from);
  const [ticked, setTicked] = useState(false);
  const counted = useRef(false);
  const discount = gone ? null : offered;
  const taken = applied ? discount : null;
  const price = taken ? taken.price : full;
  const added = ticked ? addOn : null;
  const total = added && ((taken && added.discounted) || added.total);
  const line = LINES[state] ?? (gone && state === "idle" ? "The discount is not available any more, so nothing was charged. The price is the full one again." : undefined);
  const apply = (on: boolean) => {
    setApplied(on);
    if (!on || !offered || counted.current) return;
    // Not counted while tracking is off: a later tap, once it is on, still is.
    counted.current = trackDiscount(id, offered.id);
  };

  useEffect(() => {
    document.title = `${product.name} | Sight of Anshul`;
  }, [product.name]);

  return (
    <section className="mx-auto max-w-[44rem] px-5 pb-24 pt-10 sm:px-8 md:pb-36 md:pt-16" id="buy">
      <h1 className="t-title mb-5">{product.name}</h1>
      <p className="mb-9 min-h-[1.5em] font-display text-5xl font-semibold tabular-nums">
        {taken && !kept ? (
          <span className="flex flex-wrap items-baseline gap-x-4">
            <s className="whitespace-nowrap text-2xl text-muted-foreground sm:text-3xl"><span className="sr-only">Full price </span>{full}</s>
            <span className="whitespace-nowrap">{price}</span>
          </span>
        ) : (
          full
        )}
      </p>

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
        <>
          {discount && <DiscountRow discount={discount} applied={applied} busy={busy} onApply={apply} />}
          {addOn && <AddOnBox addOn={addOn} total={total || price} ticked={ticked} busy={busy} onTick={setTicked} />}
          <button
            type="button"
            className="btn btn-main"
            disabled={busy}
            data-no-track
            onClick={() => {
              trackCheckoutOpened(product, "checkout page");
              void pay(added?.id, taken?.id);
            }}
          >
            <span>
              Pay {total || price}
            </span>
          </button>
        </>
      ) : (
        closed && <p>{closed}</p>
      )}

      <p role="status" aria-live="polite" className={line ? "mt-5" : "sr-only"}>{line}</p>

      <p className="mt-10 border-t border-border pt-6 text-muted-foreground">{refundLine(id)}</p>
      {added && <p className="mt-3 text-muted-foreground">{refundLine(added.id) !== refundLine(id) && `${added.name}: ${refundLine(added.id)} `}{ADD_ON_REFUND}</p>}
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

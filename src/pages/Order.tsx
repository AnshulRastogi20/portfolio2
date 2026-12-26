import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Download } from "lucide-react";
import { SellerEmail } from "@/components/PolicyPage";
import { SIGHT_PRICE, sightCallUrl } from "@/lib/catalog";
import { productForSale, type ProductId } from "@/lib/productsForSale";
import { refundLine } from "@/lib/saleTerms";
import { usePage } from "@/lib/usePage";
import { Price } from "@/tracking";

/**
 * The buyer's own page: right after paying, and again any time from the same link. The address is the proof of purchase, so this route is
 * never tracked (tracking/config.ts), sends no address to other sites and is kept out of search (vercel.json).
 */
interface Open {
  state: "open";
  product: ProductId;
  name: string;
  files: { id: string; label: string; name: string }[];
  booking: string | null;
  /** The sale's anonymous code, for the link to SIGHT. */
  ref: string;
  test?: true;
}
type View = Open | { state: "loading" | "refunded" | "invalid" | "error" };

const Order = () => {
  // Read once: moving on to another page must not ask again with that page's address.
  const [query] = useState(() => window.location.search.slice(1));
  const [view, setView] = useState<View>({ state: "loading" });
  usePage("/order");

  const load = useCallback(async () => {
    setView({ state: "loading" });
    try {
      const res = await fetch(`/api/pay/access?${query}`, { cache: "no-store" });
      const j = (await res.json()) as View;
      setView(["open", "refunded", "invalid"].includes(j.state) ? j : { state: "error" });
    } catch {
      setView({ state: "error" });
    }
  }, [query]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section className="mx-auto max-w-[52rem] px-5 pb-24 pt-10 text-lg leading-relaxed sm:px-8 md:pb-36 md:pt-16" aria-busy={view.state === "loading"}>
      {view.state === "loading" && <p role="status">Opening your order.</p>}
      {view.state === "error" && (
        <>
          <Title>Your order did not load.</Title>
          <p className="mb-6">Nothing is lost. Try again, or email <SellerEmail />.</p>
          <button type="button" className="btn btn-main" onClick={() => void load()}>Try again</button>
        </>
      )}
      {view.state === "refunded" && (
        <>
          <Title>This order was refunded.</Title>
          <p>Its files are closed. If that is a mistake, email <SellerEmail />.</p>
        </>
      )}
      {view.state === "invalid" && (
        <>
          <Title>This link does not open an order.</Title>
          <p>Part of it may be missing. Copy the whole link again, or email <SellerEmail /> and I will find your order.</p>
        </>
      )}
      {view.state === "open" && <Bought order={view} query={query} />}
    </section>
  );
};

const Title = ({ children }: { children: React.ReactNode }) => (
  <h1 className="t-title mb-5">{children}</h1>
);

const Bought = ({ order, query }: { order: Open; query: string }) => {
  const isCall = order.product === "live-call";
  return (
    <>
      <Title>{order.test ? "Test order. Nothing was bought." : isCall ? "Paid. Now pick your hour." : "It's yours."}</Title>
      <p className="t-lead mb-8">{order.name}</p>

      {order.booking && (
        <p className="mb-6">
          <a href={order.booking} className="btn btn-main">Pick a time</a>
        </p>
      )}

      {isCall && <h2 className="t-name mb-3">Included with your call</h2>}
      <ul className="divide-y divide-border border-y border-border">
        {order.files.map((f) => (
          <li key={f.id}>
            <a href={`/api/pay/download?${query}&f=${f.id}`} className="flex items-center justify-between gap-4 py-4 hover:text-brand">
              <span className="min-w-0">
                <span className="block font-medium">{f.label}</span>
                <span className="block break-all text-sm text-muted-foreground">{f.name}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2 font-medium">
                <Download className="h-4 w-4" aria-hidden /> Download
              </span>
            </a>
          </li>
        ))}
      </ul>

      {isCall && <p className="mt-6">If you later buy SIGHT, what you paid for this call comes off its price. A refunded call gives no credit.</p>}
      <p className="mt-6 text-muted-foreground">Bookmark this page. It opens your order again on any device, so keep the link to yourself.</p>
      <p className="mt-3 text-muted-foreground">
        {refundLine(order.product)} Write to <SellerEmail />.
      </p>

      {!isCall && productForSale("live-call").checkoutUrl && (
        <div className="panel on-amber mt-16 p-7 sm:p-10">
          <h2 className="t-name mb-3">Want us to do the first job together?</h2>
          <p className="mb-6 text-muted-foreground">
            The First Job Call: one hour, one to one. You share your screen and we get one job working in your own Claude, with your company in it. If you later buy SIGHT, what you paid for the call comes off its price.
          </p>
          {/* A plain link, so a full page load: Razorpay's script must never run on this page, whose address opens the files. */}
          <a href={productForSale("live-call").checkoutUrl!} className="btn btn-main">
            <span>
              Book the call for <Price product="live-call" />
            </span>
          </a>
        </div>
      )}

      {order.product === "one-chat" && (
        <div className="panel on-morning mt-6 p-7 sm:p-10">
          <h2 className="t-name mb-3">This folder waits for you to ask. SIGHT doesn't.</h2>
          <p className="mb-4 text-muted-foreground">
            SIGHT is the full system I run my own companies on: an AI operator on your own server that knows your business and does the work.
          </p>
          <p className="mb-2 font-medium">{SIGHT_PRICE.line}</p>
          <p className="mb-4 text-sm text-muted-foreground">
            {SIGHT_PRICE.terms} {SIGHT_PRICE.founding}
          </p>
          <p className="mb-6 text-muted-foreground">I don't know yet if it fits yours. Pick a time for a free fifteen-minute call, and I'll tell you.</p>
          <a href={sightCallUrl(order.ref)} className="btn btn-line">Pick a time</a>
        </div>
      )}

      {order.product === "one-chat" && (
        <p className="mt-8 text-sm text-muted-foreground">
          I may also send you up to four emails over ten days: two on getting this working, one about the First Job Call and one about SIGHT. Every one has a link that stops them.
        </p>
      )}

      <p className="mt-12 text-sm">
        <Link to="/" className="link">Back to the site</Link>
      </p>
    </>
  );
};

export default Order;

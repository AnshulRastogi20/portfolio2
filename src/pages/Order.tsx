import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Download } from "lucide-react";
import { SellerEmail } from "@/components/PolicyPage";
import { Button } from "@/components/ui/button";
import { productForSale, refundLine, type ProductId } from "@/lib/productsForSale";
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
}
type View = Open | { state: "loading" | "refunded" | "invalid" | "error" };

const Order = () => {
  // Read once: moving on to another page must not ask again with that page's address.
  const [query] = useState(() => window.location.search.slice(1));
  const [view, setView] = useState<View>({ state: "loading" });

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
    document.title = "Your order · Sight of Anshul";
    void load();
  }, [load]);

  return (
    <section className="container max-w-2xl py-20" aria-busy={view.state === "loading"}>
      {view.state === "loading" && <p role="status">Opening your order.</p>}
      {view.state === "error" && (
        <>
          <Title>Your order did not load.</Title>
          <p className="mb-6">Nothing is lost. Try again, or email <SellerEmail />.</p>
          <Button size="lg" onClick={() => void load()}>Try again</Button>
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
  <h1 className="mb-5 font-display text-4xl font-semibold leading-tight md:text-5xl">{children}</h1>
);

const Bought = ({ order, query }: { order: Open; query: string }) => {
  const isCall = order.product === "live-call";
  return (
    <>
      <Title>{isCall ? "Paid. Now pick your hour." : "It's yours."}</Title>
      <p className="mb-8 text-lg">{order.name}</p>

      {order.booking && (
        <Button asChild size="lg" className="mb-10">
          <a href={order.booking}>Pick a time</a>
        </Button>
      )}

      {isCall && <h2 className="mb-3 font-display text-xl font-semibold">Included with your call</h2>}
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

      <p className="mt-6 text-muted-foreground">Bookmark this page. It opens your order again on any device, so keep the link to yourself.</p>
      <p className="mt-3 text-muted-foreground">
        {refundLine(order.product)} Write to <SellerEmail />.
      </p>

      {!isCall && productForSale("live-call").checkoutUrl && (
        <div className="mt-14 rounded-2xl border border-border bg-card p-6 md:p-8">
          <h2 className="mb-3 font-display text-2xl font-semibold">Want me to set it up with you?</h2>
          <p className="mb-6 text-muted-foreground">
            One hour, one to one. You share your screen and we set up Run Your Company From One Chat on your computer, with your company in it.
          </p>
          <Button asChild size="lg">
            {/* A plain link, so a full page load: Razorpay's script must never run on this page, whose address opens the files. */}
            <a href={productForSale("live-call").checkoutUrl!}>
              Book the call for <Price product="live-call" />
            </a>
          </Button>
        </div>
      )}

      <p className="mt-12 text-sm">
        <Link to="/" className="underline underline-offset-4">Back to the site</Link>
      </p>
    </>
  );
};

export default Order;

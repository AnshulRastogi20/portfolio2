import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Download } from "lucide-react";
import { SellerEmail } from "@/components/PolicyPage";
import { Player } from "@/components/ProductFilm";
import { BUSINESS_PACK, PACK_NO_FILM, SIGHT_PRICE, sightCallUrl } from "@/lib/catalog";
import { buyPath, keepUpgradeFrom, useBuyAddress, usePackOffer } from "@/lib/checkout";
import { buyerFilm, leadsToSight } from "@/lib/films";
import { PACK_UPGRADE, type OrderId } from "@/lib/productsForSale";
import { refundLine, REFUND_WINDOW, UPGRADE_REFUND } from "@/lib/saleTerms";
import { usePage } from "@/lib/usePage";
import { Price, trackOrderPage } from "@/tracking";

/**
 * The buyer's own page: right after paying, and again any time from the same link. The address is the proof of purchase, so this route is
 * private to the trackers (tracking/config.ts; only the SIGHT film and the click under it are counted, without the address), sends no address to other sites and is kept out of search (vercel.json).
 */
interface Open {
  state: "open";
  product: OrderId;
  name: string;
  files: { id: string; label: string; name: string }[];
  booking: string | null;
  /** The sale's anonymous code, for the link to SIGHT. */
  ref: string;
  test?: true;
}
/** "linked": a pack upgrade whose price counted a product that was refunded since. */
type View = Open | { state: "loading" | "refunded" | "linked" | "invalid" | "error" };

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
      setView(["open", "refunded", "linked", "invalid"].includes(j.state) ? j : { state: "error" });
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
      {view.state === "linked" && (
        <>
          <Title>This pack is closed.</Title>
          <p>A product that lowered its price was refunded, so the pack is refunded too. If its money has not come back, email <SellerEmail />.</p>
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

/**
 * The pack, for a buyer of single products (owner, 26 December 2026): the one main offer on their page, right under the files. It is asked for
 * once the files are there and shows nothing until the server names a price. Which products the price counts is not said, only how many.
 */
const PackStep = ({ order, query }: { order: Open; query: string }) => {
  const { offer } = usePackOffer(query);
  useEffect(() => {
    if (offer) keepUpgradeFrom(query);
  }, [offer, query]);
  if (!offer) return null;
  const { price, pack, singles, count, least, mailbox } = offer;
  const others = ["", "the one product you don't have, and ", "the two products you don't have, and ", "the three products you don't have, and ", "the four products you don't have, and ", "the other five products and "];
  return (
    <div className="panel on-amber mt-16 p-7 sm:p-10" data-place="pack step">
      <h2 className="t-name mb-3">Get the rest of the pack for {price} more.</h2>
      <p className="mb-4">
        You get {others[6 - count]}The Missing Pieces, a 41-page guide to the steps the products leave out. The guide comes only in the pack.
      </p>
      <p className="mb-4">
        {least
          ? `${BUSINESS_PACK.name} costs ${pack}. With what you already own, you pay ${price}.`
          : `${BUSINESS_PACK.name} costs ${pack}. ${count === 1 ? "Your product" : `Your ${count} products`} cost ${singles}, so that comes off.`}
      </p>
      {!mailbox && (
        <p className="mb-4">Bought another product before, with the same email address? Open this page from the link in your email, and that one comes off too.</p>
      )}
      <p className="mb-6">
        {PACK_NO_FILM} {order.product === "one-chat" && "You keep yours, on this page. "}
        You have {REFUND_WINDOW} from this payment to ask for a refund. {UPGRADE_REFUND}
      </p>
      {/* A plain link, so a full page load: Razorpay's script must never run on this page, whose address opens the files. */}
      <a href={buyPath(PACK_UPGRADE)} className="btn btn-main">
        Get the pack for {price}
      </a>
    </div>
  );
};

/** The First Job Call: the main offer once somebody has the pack, a smaller second one before that. */
const CallStep = ({ main }: { main: boolean }) => {
  const address = useBuyAddress("live-call");
  if (!address) return null;
  const button = (look: string) => (
    <a href={address} className={`btn ${look}`}>
      <span>
        Book the call for <Price product="live-call" />
      </span>
    </a>
  );
  if (!main)
    return (
      <div className="mt-10">
        <h2 className="mb-2 font-medium">Want us to do the first job together?</h2>
        <p className="mb-4 text-base text-muted-foreground">The First Job Call: one hour, one to one, until one job works in your own Claude.</p>
        {button("btn-line btn-sm")}
      </div>
    );
  return (
    <div className="panel on-amber mt-16 p-7 sm:p-10">
      <h2 className="t-name mb-3">Want us to do the first job together?</h2>
      <p className="mb-6 text-muted-foreground">
        The First Job Call: one hour, one to one. You share your screen and we get one job working in your own Claude, with your company in it. If you later buy SIGHT, what you paid for the call comes off its price.
      </p>
      {button("btn-main")}
    </div>
  );
};

/**
 * The one step to SIGHT, for buyers of the pack or the First Job Call (lib/films.ts). With a film it is the film, the free call directly
 * under it, and the price outside the film's panel. Without one they read it instead.
 */
const SightStep = ({ order, film }: { order: Open; film: ReturnType<typeof buyerFilm> }) => {
  const name = "Book the free 15-minute call";
  const count = () => trackOrderPage("link_click", { label: name, to: "www.upnrunning.in/sight/call", place: "sight step", product: order.product });
  const call = (
    <a href={sightCallUrl(order.product, order.ref)} onClick={count} onAuxClick={(e) => e.button === 1 && count()} className={film ? "btn btn-main" : "btn btn-line"}>
      {name}
    </a>
  );
  const price = (
    <>
      <p className="mb-2 font-medium">{SIGHT_PRICE.line}</p>
      <p className="mb-4 text-sm text-muted-foreground">
        {SIGHT_PRICE.terms} {SIGHT_PRICE.founding}
      </p>
    </>
  );
  const heading = "What I use when I don't want to do the work myself.";
  if (film)
    return (
      <>
        <div className="panel on-morning mt-16 p-4 sm:p-10">
          <h2 className="t-name mb-5 px-3 pt-3 sm:p-0">{heading}</h2>
          <Player id={order.product} film={film} kind="buyer film" label="The film about SIGHT" />
          <p className="mt-6 px-1 pb-2 sm:p-0">{call}</p>
        </div>
        <div className="mt-8">
          <h3 className="mb-2 font-medium">What SIGHT costs</h3>
          {price}
        </div>
      </>
    );
  return (
    <div className="panel on-morning mt-16 p-7 sm:p-10">
      <h2 className="t-name mb-3">{heading}</h2>
      <p className="mb-4 text-muted-foreground">
        SIGHT is the full system I run my own companies on: an AI operator on your own server that knows your business and does the work.
      </p>
      {price}
      <p className="mb-6 text-muted-foreground">I don't know yet if it fits yours. Pick a time for a free fifteen-minute call, and I'll tell you.</p>
      {call}
    </div>
  );
};

/** Which emails may follow, by what was bought. The CRM sends them (docs/checkout.md, "The emails after a sale"): change both together. */
const emailsLine = (id: OrderId): string => {
  const stop = "Every one has a link that stops them.";
  if (id === "live-call") return "I may also send you one email about SIGHT, the day after your call. It has a link that stops these emails.";
  if (leadsToSight(id)) return `I may also send you up to three emails over about ten days: one on getting started, one about the First Job Call and one about SIGHT. ${stop}`;
  return `I may also send you up to four emails over about ten days: one on getting started, one about ${BUSINESS_PACK.name}, one about the First Job Call and one about SIGHT. If you buy the pack later, its own emails take over from there. ${stop}`;
};

const Bought = ({ order, query }: { order: Open; query: string }) => {
  const isCall = order.product === "live-call";
  // Buyers of the pack or the call are led to SIGHT, everyone else to the pack. One main offer at a time.
  const invested = leadsToSight(order.product);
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
        {refundLine(order.product)} {order.product === PACK_UPGRADE && `${UPGRADE_REFUND} `}Write to <SellerEmail />.
      </p>
      {order.product === PACK_UPGRADE && <p className="mt-3 text-muted-foreground">{PACK_NO_FILM} If you bought One Chat, the film stays on that order's page.</p>}

      {!invested && <PackStep order={order} query={query} />}
      {!isCall && <CallStep main={invested} />}
      {invested && <SightStep order={order} film={buyerFilm(order.product)} />}

      <p className="mt-8 text-sm text-muted-foreground">{emailsLine(order.product)}</p>

      <p className="mt-12 text-sm">
        <Link to="/" className="link">Back to the site</Link>
      </p>
    </>
  );
};

export default Order;

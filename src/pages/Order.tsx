import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Download } from "lucide-react";
import { SellerEmail } from "@/components/PolicyPage";
import { Player } from "@/components/ProductFilm";
import { BUSINESS_PACK, CATALOG, SIGHT_PRICE, sightCallUrl } from "@/lib/catalog";
import { boughtHere, buyPath, keepUpgradeFrom, useBuyAddress, usePackOffer } from "@/lib/checkout";
import { buyerFilm, leadsToSight } from "@/lib/films";
import { CALL_IDS, isCall, PACK_UPGRADE, productForSale, type CallId, type OrderId, type ProductId } from "@/lib/productsForSale";
import { ADD_ON_REFUND, ADS_CALL_READY, refundLine, REFUND_WINDOW, UPGRADE_REFUND } from "@/lib/saleTerms";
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
  /** Everything this payment bought that was not given back: the product and its add-on. */
  items: OrderId[];
  /** `of`: the product a file belongs to, when there are two. */
  files: { id: string; label: string; name: string; of?: string }[];
  /** The add-on that was given back alone. */
  closed?: string;
  /** Razorpay did not answer, so an add-on would not be listed. */
  unread?: true;
  booking: string | null;
  /** The one offer on this page, set per product in server/pay/catalogue.js. */
  next: "business-pack" | CallId | null;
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
const PackStep = ({ order, query, onNo }: { order: Open; query: string; onNo: () => void }) => {
  const { offer } = usePackOffer(query);
  useEffect(() => {
    if (offer) keepUpgradeFrom(query);
  }, [offer, query]);
  if (!offer) return null;
  const { price, pack, singles, count, least, mailbox } = offer;
  const others = ["", "the one product you don't have, and ", "the two products you don't have, and ", "the three products you don't have, and ", "the other four products and "];
  return (
    <div className="panel on-amber mt-16 p-7 sm:p-10" data-place="pack step">
      <h2 className="t-name mb-3">Get the rest of the pack for {price} more.</h2>
      <p className="mb-4">
        You get {others[5 - count]}The Missing Pieces, a 41-page guide to the steps the products leave out. The guide comes only in the pack.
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
        You have {REFUND_WINDOW} from this payment to ask for a refund. {UPGRADE_REFUND}
      </p>
      {/* A plain link, so a full page load: Razorpay's script must never run on this page, whose address opens the files. */}
      <YesOrNo onNo={onNo}>
        <a href={buyPath(PACK_UPGRADE)} className="btn btn-main">
          Get the pack for {price}
        </a>
      </YesOrNo>
    </div>
  );
};

const KIT = CATALOG["ads-with-claude"];
const CALL_OFFER: Record<CallId, { title: string; text: string }> = {
  "live-call": {
    title: "Want us to do the first job together?",
    text: "The First Job Call: one hour, one to one. You share your screen and we get one job working in your own Claude, with your company in it. If you later buy SIGHT, what you paid for the call comes off its price.",
  },
  // Stands only on the page of the kit's buyers, so it can say "the kit".
  "ads-call": {
    title: "Want us to do your first ads check together?",
    text: "The First Ads Call: one hour, one to one. You share your screen and do the clicking. We fill in the money sheet and your numbers, run the check, open the one repair sheet it names and write down your stop amount. We are done when you have one thing to change next, or a date to look again. If you later buy SIGHT, what you paid for the call comes off its price.",
  },
};

/** One of the calls. */
const CallStep = ({ id, onNo }: { id: CallId; onNo: () => void }) => {
  const address = useBuyAddress(id);
  if (!address) return null;
  return (
    <div className="panel on-amber mt-16 p-7 sm:p-10" data-place="call step">
      <h2 className="t-name mb-3">{CALL_OFFER[id].title}</h2>
      <p className="mb-6 text-muted-foreground">{CALL_OFFER[id].text}</p>
      {id === "ads-call" && (
        <p className="mb-6">
          <a href="/ads-call" className="link">See how the hour goes</a>
        </p>
      )}
      <YesOrNo onNo={onNo}>
        <a href={address} className="btn btn-main">
          <span>
            Book the call for <Price product={id} />
          </span>
        </a>
      </YesOrNo>
    </div>
  );
};

/** The no stands beside the yes, in the same size. */
const YesOrNo = ({ children, onNo }: { children: React.ReactNode; onNo: () => void }) => (
  <div className="flex flex-wrap gap-3">
    {children}
    <button type="button" className="btn btn-line" onClick={onNo}>
      No thanks
    </button>
  </div>
);

/** A no is kept for this order in this browser, so a reload does not ask again. */
function useNo(key: string): [boolean, () => void] {
  const name = `soa.no.${key}`;
  const [no, setNo] = useState(() => {
    try {
      return localStorage.getItem(name) !== null;
    } catch {
      return false;
    }
  });
  const say = () => {
    setNo(true);
    try {
      localStorage.setItem(name, "1");
    } catch {
      // Blocked storage: gone for this visit only.
    }
  };
  return [no, say];
}

/** The one next offer (owner, 28 December 2026). Not for what this browser has bought already, and gone after a no. */
const NextStep = ({ order, query, next }: { order: Open; query: string; next: ProductId }) => {
  const [no, sayNo] = useNo(`${next}.${new URLSearchParams(query).get("p")}`);
  // One call is enough: whoever bought either is not offered the other. The CRM leaves out the email the same way.
  if (no || (isCall(next) ? CALL_IDS.some(boughtHere) : boughtHere(next))) return null;
  if (isCall(next)) return <CallStep id={next} onNo={sayNo} />;
  return next === BUSINESS_PACK.id ? <PackStep order={order} query={query} onNo={sayNo} /> : null;
};

/**
 * The one step to SIGHT, for buyers of the pack or a call (lib/films.ts). With a film it is the film, the free call directly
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
const emailsLine = (id: OrderId, hasCall: boolean, hasKit: boolean): string => {
  const call = `one about the ${productForSale(hasKit ? "ads-call" : "live-call").name}`;
  const stop = "Every one has a link that stops them.";
  if (hasCall) return "I may also send you one email about SIGHT, the day after your call. It has a link that stops these emails.";
  if (leadsToSight(id)) return `I may also send you up to three emails over about ten days: one on getting started, ${call} and one about SIGHT. ${stop}`;
  if (!productForSale("business-pack").checkoutUrl) return `I may also send you up to three emails over about ten days: one on getting started, ${call} and one about SIGHT. ${stop}`;
  return `I may also send you up to four emails over about ten days: one on getting started, one about ${BUSINESS_PACK.name}, ${call} and one about SIGHT. If you buy the pack later, its own emails take over from there. ${stop}`;
};

/** What the ads call needs. The kit is not part of it, so a buyer without it is told before the hour, not in it. */
const AdsCallReady = ({ hasKit }: { hasKit: boolean }) => (
  <div className="mb-6">
    <h2 className="t-name mb-3">Have these ready for the call</h2>
    <ul className="list-disc space-y-2 pl-5">
      <li>
        The kit, <a href={KIT.path} className="link">{KIT.name}</a>{!hasKit && " It is not part of this call. If you don't have it yet, you need it before we talk."}
      </li>
      {ADS_CALL_READY.map((line) => <li key={line}>{line}</li>)}
    </ul>
    <p className="mt-3">You do all the clicking. I never ask for a password or for access to your ad account.</p>
  </div>
);

const Bought = ({ order, query }: { order: Open; query: string }) => {
  const callOrder = isCall(order.product);
  const hasCall = order.items.some(isCall);
  const hasKit = order.items.includes(KIT.id);
  const second = order.items[1];
  // Buyers of the pack or the call are led to SIGHT too, everyone else only to the one next offer.
  const invested = order.items.some(leadsToSight);
  return (
    <>
      <Title>{order.test ? "Test order. Nothing was bought." : callOrder ? "Paid. Now pick your hour." : "It's yours."}</Title>
      <p className="t-lead mb-8">{order.name}</p>

      {order.booking && (
        <p className="mb-6">
          <a href={order.booking} className="btn btn-main">Pick a time</a>
        </p>
      )}

      {order.items.includes("ads-call") && <AdsCallReady hasKit={hasKit} />}
      {order.product === "live-call" && !second && <h2 className="t-name mb-3">Included with your call</h2>}
      {order.closed && <p className="mb-6">{order.closed} was refunded, so its files are closed.</p>}
      {order.unread && <p className="mb-6">Bought something together with this? If it is missing here, reload the page in a few minutes.</p>}
      {order.files.length > 0 && <ul className="divide-y divide-border border-y border-border">
        {order.files.map((f) => (
          <li key={f.id}>
            <a href={`/api/pay/download?${query}&f=${f.id}`} className="flex items-center justify-between gap-4 py-4 hover:text-brand">
              <span className="min-w-0">
                {f.of && <span className="block text-sm">{f.of}</span>}
                <span className="block font-medium">{f.label}</span>
                <span className="block break-all text-sm text-muted-foreground">{f.name}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2 font-medium">
                <Download className="h-4 w-4" aria-hidden /> Download
              </span>
            </a>
          </li>
        ))}
      </ul>}

      {hasCall && <p className="mt-6">If you later buy SIGHT, what you paid for this call comes off its price. A refunded call gives no credit.</p>}
      <p className="mt-6 text-muted-foreground">Bookmark this page. It opens your order again on any device, so keep the link to yourself.</p>
      <p className="mt-3 text-muted-foreground">
        {refundLine(order.product)} {second && refundLine(second) !== refundLine(order.product) && `${second === "ads-call" ? productForSale(second).name : order.files.find((f) => f.id.startsWith(`${second}.`))?.of}: ${refundLine(second)} `}
        {second && `${ADD_ON_REFUND} `}
        {order.product === PACK_UPGRADE && `${UPGRADE_REFUND} `}Write to <SellerEmail />.
      </p>

      {order.next && <NextStep order={order} query={query} next={order.next} />}
      {invested && <SightStep order={order} film={buyerFilm(order.product)} />}

      <p className="mt-8 text-sm text-muted-foreground">{emailsLine(order.product, hasCall, hasKit)}</p>

      <p className="mt-12 text-sm">
        <Link to="/" className="link">Back to the site</Link>
      </p>
    </>
  );
};

export default Order;

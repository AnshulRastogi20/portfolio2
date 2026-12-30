import type { ReactNode } from "react";
import { Check, X } from "lucide-react";
import { Link } from "react-router-dom";
import { BUSINESS_PACK, LISTED, SIGHT_PRICE, SIGHT_URL } from "@/lib/catalog";
import { FILMS, type FilmId } from "@/lib/films";
import { useOffers } from "@/lib/checkout";
import { inrPrice, productForSale, type ProductId } from "@/lib/productsForSale";
import { DOWNLOAD_REFUND } from "@/lib/saleTerms";
import { ByCurrency, Price as VisitorPrice } from "@/tracking";
import { BuyButton, BuyPoint, NotOnSale, PriceTag } from "./Buy";
import { BtnArrow } from "./motion";
import { ProductFilm } from "./ProductFilm";

export type Tone = "on-amber" | "on-teal" | "on-plum" | "on-night" | "on-morning";

/**
 * The opening of every page: a colour panel under the floating navbar, with the second line stepping out from behind the first.
 * A product page names its product in `film`: once that product has a sales film, the film stands where `aside` was, next to the buy button.
 */
export const PageTop = ({ tone, title, behind, lead, children, aside: picture, film }: { tone: Tone; title: string; behind?: string; lead?: ReactNode; children?: ReactNode; aside?: ReactNode; film?: FilmId }) => {
  const plays = film && FILMS[film];
  const aside = plays ? <ProductFilm id={film} /> : picture;
  return (
    <section className="p-2 sm:p-3">
      <div className={`panel ${tone}`}>
        <div className={`mx-auto grid w-full max-w-[1320px] gap-10 px-5 pb-10 pt-28 sm:px-10 md:pb-20 md:pt-44 lg:px-16 ${plays ? "md:!pb-16 md:!pt-32 lg:grid-cols-2 lg:items-center lg:gap-14" : aside ? "md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-center md:gap-14 md:!pb-16 md:!pt-32" : ""}`}>
          <div>
            <h1 className={`t-hero ${aside ? "max-w-[15ch]" : "max-w-[18ch]"}`}>
              <span className="relative z-10 block">{title}</span>
              {behind && <span className="behind-line block text-brand">{behind}</span>}
            </h1>
            {lead && <div className="mt-5 max-w-[54ch] space-y-4 text-lg leading-relaxed text-muted-foreground md:mt-7 md:text-xl md:leading-relaxed">{lead}</div>}
            {children}
          </div>
          {aside}
        </div>
      </div>
    </section>
  );
};

/** Rupees alone for a visitor in India. Everybody else: dollars, and what a buyer in India pays. */
export const Price = ({ id, className = "text-5xl md:text-6xl" }: { id: ProductId; className?: string }) => {
  const rupees = useOffers().currency === "INR";
  return (
    // The padding is the height of the line that rupees do without, so nothing below moves when the price arrives.
    <p className={`leading-none ${rupees ? "py-3.5" : ""}`}>
      <span className={`font-display font-semibold tabular-nums ${className}`}>
        {/* Rupees are twice as wide: smaller where they would break into two lines. The line keeps its height. */}
        <VisitorPrice product={id} className={rupees ? "whitespace-nowrap text-[length:min(1em,3rem)] sm:text-[length:1em] md:text-[length:min(1em,7.6vw)]" : "big-price"} />
      </span>
      {!rupees && <ByCurrency className="mt-2 block text-sm text-muted-foreground" usd={<>or {inrPrice(productForSale(id))} in India</>} inr={null} />}
    </p>
  );
};

/** Price and button for the first screen of a product page. */
export const FirstBuy = ({ id }: { id: ProductId }) => (
  <div id="first-buy" className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4 md:mt-9">
    <Price id={id} />
    <BuyButton product={id} arrow />
  </div>
);

/**
 * The extra in every download: PASTE-INTO-CLAUDE-CODE.md. A page shows this only while its product has `claudePrompt` in
 * server/pay/catalogue.js (tested). Who can use Claude Code: code.claude.com/docs/en/setup, read 25 December 2026.
 */
export const ClaudePrompt = ({ does, className = "" }: { does: string; className?: string }) => (
  <p className={`flex max-w-[54ch] gap-3 leading-relaxed ${className}`}>
    <Check aria-hidden="true" strokeWidth={2.5} className="mt-1 h-5 w-5 shrink-0" />
    <span>
      <b className="font-semibold">Extra: a copy-paste Claude Code prompt I made for you.</b> {does} Claude Code needs a paid Claude plan or API credit.
    </span>
  </p>
);

/** The buying point of a download. */
export const GetIt = ({ id, title, text, children }: { id: ProductId; title: string; text: ReactNode; children?: ReactNode }) => (
  <section className="wrap pb-24 md:pb-36">
    <div id="get" className="panel on-amber grid gap-8 p-7 sm:p-12 md:grid-cols-2 md:gap-14 lg:p-16">
      <div>
        <Price id={id} className="text-7xl md:text-8xl" />
        <h2 className="t-title mt-8">{title}</h2>
        <p className="mt-4 max-w-[44ch] leading-relaxed text-muted-foreground md:text-lg">{text}</p>
        {children}
      </div>
      <div className="self-end">
        <BuyPoint product={id} />
        <p className="mt-6 border-t border-border pt-5 leading-relaxed">
          {DOWNLOAD_REFUND}{" "}
          <Link to="/refund-policy" className="underline underline-offset-4">
            Refund policy
          </Link>
        </p>
      </div>
    </div>
  </section>
);

export interface BookPage {
  src: string;
  alt: string;
  title: string;
  text: string;
}
/** Real pages of a guide, 700 by 950, each with what it shows. They slide sideways on a phone, so each stays large enough to read. */
export const BookPages = ({ title, text, pages }: { title: string; text: string; pages: BookPage[] }) => (
  <section className="bg-paper">
    <div className="wrap band">
      <h2 className="t-title max-w-[18ch]">{title}</h2>
      <p className="t-lead mt-5">{text}</p>
      <ul className="-mx-5 mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 md:mx-0 md:mt-14 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-14 md:overflow-visible md:px-0 md:pb-0 xl:grid-cols-4 xl:gap-x-6">
        {pages.map((p) => (
          <li key={p.src} className="w-[82%] shrink-0 snap-center md:w-auto">
            <figure>
              <img src={p.src} alt={p.alt} width={700} height={950} loading="lazy" decoding="async" className="w-full rounded-xl shadow-[0_24px_50px_-26px_rgb(0_0_0/0.5)]" />
              <figcaption className="mt-5">
                <h3 className="t-name">{p.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{p.text}</p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

/**
 * Who a guide is not for, in the owner's own words of 25 December 2026. The same page stands in the guides. `from` says where the product comes
 * from when it is not all his own work.
 */
export const NotFor = ({ from = "Being honest, these are tips, prompts and strategies I worked out for myself." }: { from?: string }) => (
  <section className="px-2 pb-24 sm:px-3 md:pb-36">
    <div className="panel on-plum">
      <div className="wrap band grid gap-10 md:grid-cols-2 md:gap-16">
        <div>
          <h2 className="t-title">This is not for you if</h2>
          <ul className="mt-8 space-y-5 text-xl leading-snug md:text-2xl">
            {["You want everything to happen by itself.", 'You only ask: "What can it do for me?"'].map((line) => (
              <li key={line} className="flex gap-4">
                <X aria-hidden="true" strokeWidth={2.5} className="mt-0.5 h-6 w-6 shrink-0 text-brand" />
                {line}
              </li>
            ))}
          </ul>
          <p className="mt-9 border-t border-border pt-7 text-xl leading-snug md:text-2xl">
            <span className="block text-base text-muted-foreground md:text-lg">It is for you if you ask:</span>
            <span className="mt-2 block font-semibold">"How can I make the best use of it?"</span>
          </p>
        </div>
        <div className="space-y-5 text-lg leading-relaxed text-muted-foreground md:pt-2">
          <p className="font-display text-2xl font-semibold leading-snug text-foreground">Your hard work is most of it. This guide is a few drops, a catalyst in your reaction.</p>
          <p>
            {from} There is no guarantee they will work for you. But you have a better chance if you start with them than without them. That slight chance is all you are buying.
          </p>
        </div>
      </div>
    </div>
  </section>
);

/** The other downloads and the pack, at the end of a product page. */
export const OtherProducts = ({ not }: { not: ProductId }) => (
  <section className="bg-paper">
    <div className="wrap band">
      <h2 className="t-title">The other parts</h2>
      <ul className="mt-10 grid gap-4 md:mt-14 md:grid-cols-3">
        {[...LISTED, BUSINESS_PACK]
          .filter((p) => p.id !== not)
          .map((p) => (
            <li key={p.id}>
              <Link to={p.path} className="panel group flex h-full flex-col bg-background p-7">
                <p className="font-display text-3xl font-semibold tabular-nums"><PriceTag id={p.id} /><NotOnSale id={p.id} /></p>
                <h3 className="t-name mt-4">{p.name}</h3>
                <p className="mb-7 mt-2 leading-relaxed text-muted-foreground">{p.line}</p>
                <span className="btn btn-line btn-sm mt-auto self-start">
                  See what's inside <BtnArrow />
                </span>
              </Link>
            </li>
          ))}
      </ul>
    </div>
  </section>
);

const CALL_PRICE = <PriceTag id="live-call" />;
const ROWS: [string, ReactNode, string][] = [
  ["What it is", "A small starter setup in your own Claude app", "The full system I run my companies on"],
  ["When it works", "When you open it and ask", "When you ask, and on its own at the times you set"],
  ["What it touches", "Nothing outside its folder. You paste things in, and you send what goes out", "The one or two tools its jobs need. It asks for your yes from your phone"],
  ["Where it lives", "On your computer", "On your company's own server"],
  ["Who sets it up", <>You, or the two of us on the {CALL_PRICE} call</>, "I install it for you"],
  ["Price", <>Free, or {CALL_PRICE} with me on a call</>, `${SIGHT_PRICE.line} ${SIGHT_PRICE.terms} ${SIGHT_PRICE.founding}`],
];

/** The free setup and SIGHT next to each other, because people mix them up. */
export const SetupOrSight = () => (
  <section className="wrap band">
    <h2 className="t-title max-w-[20ch]">The starter setup, and the full system.</h2>
    <p className="t-lead mt-5">
      The system I run my companies on is SIGHT. The starter setup is a small, free version of how I work with it. They are two different things.
    </p>
    <div className="mt-10 grid gap-4 md:mt-14 md:grid-cols-2">
      {([1, 2] as const).map((col) => (
        <div key={col} className={`panel p-7 sm:p-10 ${col === 1 ? "bg-[#FBE7B8]" : "on-night"}`}>
          <h3 className="t-title !text-[clamp(1.7rem,1.3rem+1.4vw,2.4rem)]">{col === 1 ? "The starter setup" : "SIGHT"}</h3>
          <dl className="mt-7 space-y-5">
            {ROWS.map((r) => (
              <div key={r[0]}>
                <dt className={`text-sm ${col === 1 ? "text-foreground/70" : "text-muted-foreground"}`}>{r[0]}</dt>
                <dd className="mt-0.5 text-lg leading-snug">{r[col]}</dd>
              </div>
            ))}
          </dl>
          {col === 2 && (
            <a href={SIGHT_URL} className="btn btn-line mt-8">
              See SIGHT <BtnArrow />
            </a>
          )}
        </div>
      ))}
    </div>
  </section>
);

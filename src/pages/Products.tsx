import { Link } from "react-router-dom";
import { SellerEmail } from "@/components/PolicyPage";
import { NotOnSale, priceOf } from "@/components/Buy";
import { PageTop, Price } from "@/components/PageParts";
import { BtnArrow, Rise } from "@/components/motion";
import { BUSINESS_PACK, LISTED, LIVE_CALL, PACK_SAVING, SIGHT_PRICE, SIGHT_URL } from "@/lib/catalog";
import { inrPrice, PAYMENT_OPEN, productForSale } from "@/lib/productsForSale";
import { CALL_CREDIT, CALL_REFUND, CALL_WORKING, DOWNLOAD_REFUND } from "@/lib/saleTerms";
import { SELLER } from "@/lib/seller";
import { usePage } from "@/lib/usePage";

const CHOOSE: [string, string][] = [
  ["I want to run my work the way you run yours", "one-chat"],
  ["I can build with AI, but I have never sold what I built", "ai-product"],
  ["I should be posting, but I don't film or edit", "reel-factory"],
  ["My reels get comments, not customers", "comment-to-customer"],
  ["I have a site, and Google sends nobody to it", "zero-to-50"],
  ["I want to run my own Meta ads, with Claude doing the reading", "ads-with-claude"],
  ["I want all of them, and the steps in between", "business-pack"],
  ["I want us to set it up together", "live-call"],
];

const TONES = ["bg-[#FBE7B8]", "on-plum", "on-night", "on-teal", "on-morning", "on-plum"];

const Products = () => {
  usePage("/products");
  return (
    <>
      <PageTop
        tone="on-amber"
        title="Five downloads, one pack,"
        behind="and one live call."
        lead={<p>One payment each, no subscription. Buyers in India pay the rupee price, with GST included. Everyone else pays in US dollars. The One Chat folder is free.</p>}
      >
        {!PAYMENT_OPEN && (
          <p className="mt-7 max-w-[54ch] border-t border-border pt-5 leading-relaxed">
            <b className="font-semibold">Payment is not open yet.</b> You can see everything here and leave your email on any page to hear when it opens. Questions before then: <SellerEmail />.
          </p>
        )}
      </PageTop>

      <section className="wrap band">
        <h2 className="t-title">Which one is yours?</h2>
        <ul className="mt-8 md:mt-12">
          {CHOOSE.map(([need, id]) => (
            <li key={id} className="border-t border-border last:border-b">
              <a href={`#${id}`} className="group grid items-baseline gap-1 py-5 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-8 md:py-6">
                <span className="text-xl leading-snug md:text-2xl">{need}</span>
                <span className="font-semibold text-brand group-hover:underline group-hover:underline-offset-4">{[...LISTED, BUSINESS_PACK, LIVE_CALL].find((p) => p.id === id)!.name}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap space-y-4 pb-4 md:space-y-6 md:pb-6">
        {LISTED.map((p, i) => (
          <article key={p.id} id={p.id} className={`panel grid md:grid-cols-2 ${TONES[i]}`}>
            <div className="flex flex-col items-start p-7 sm:p-10 lg:p-14">
              <h2 className="t-title">{p.name}</h2>
              <p className="mt-4 text-lg leading-relaxed">{p.line}</p>
              <p className={`mt-3 leading-relaxed ${i ? "text-muted-foreground" : "text-foreground/75"}`}>{p.inside}.</p>
              <p className="mb-8 mt-7">
                <span className="font-display text-4xl font-semibold tabular-nums">{priceOf(p.id)}</span>
                {p.id !== "one-chat" && <span className="text-muted-foreground"> or {inrPrice(productForSale(p.id))} in India</span>}
                <NotOnSale id={p.id} />
              </p>
              <Link to={p.path} className="btn btn-main mt-auto">
                See what's inside <BtnArrow />
              </Link>
            </div>
            <div className="grid min-h-[16rem] place-items-center p-7 pt-0 sm:p-10 md:pt-10">
              <Rise className="w-full">
                <img src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} loading="lazy" decoding="async" className={`mx-auto rounded-xl shadow-[0_30px_60px_-24px_rgb(0_0_0/0.55)] ${p.image.height > p.image.width ? "w-[62%] max-w-[300px]" : "w-full"}`} />
              </Rise>
            </div>
          </article>
        ))}
        <article id={BUSINESS_PACK.id} className="panel on-amber grid md:grid-cols-2">
          <div className="flex flex-col items-start p-7 sm:p-10 lg:p-14">
            <h2 className="t-title">{BUSINESS_PACK.name}</h2>
            <p className="mt-4 text-lg leading-relaxed">{BUSINESS_PACK.line}</p>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              {BUSINESS_PACK.inside}.
            </p>
            <p className="mt-7">
              <span className="font-display text-4xl font-semibold tabular-nums">${productForSale(BUSINESS_PACK.id).price}</span>
              <span className="text-muted-foreground"> or {inrPrice(productForSale(BUSINESS_PACK.id))} in India</span>
              <NotOnSale id={BUSINESS_PACK.id} />
            </p>
            <p className="mb-8 mt-3 leading-relaxed text-muted-foreground">{PACK_SAVING}</p>
            <Link to={BUSINESS_PACK.path} className="btn btn-main mt-auto">
              See what's inside <BtnArrow />
            </Link>
          </div>
          <div className="grid min-h-[16rem] place-items-center p-7 pt-0 sm:p-10 md:pt-10">
            <Rise className="w-full">
              <img src={BUSINESS_PACK.image.src} alt={BUSINESS_PACK.image.alt} width={BUSINESS_PACK.image.width} height={BUSINESS_PACK.image.height} loading="lazy" decoding="async" className="mx-auto w-[62%] max-w-[300px] rounded-xl shadow-[0_30px_60px_-24px_rgb(0_0_0/0.55)]" />
            </Rise>
          </div>
        </article>
        <p className="py-4 text-lg leading-relaxed">
          For every paid download, the pack included: {DOWNLOAD_REFUND}
        </p>
      </section>

      <section className="wrap pb-24 md:pb-36">
        <article id="live-call" className="panel grid gap-10 bg-[#CFE6E2] p-7 sm:p-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-14 lg:p-14">
          <div className="flex flex-col items-start">
            <h2 className="t-title">{LIVE_CALL.name}</h2>
            <p className="mt-4 text-lg leading-relaxed">{LIVE_CALL.line}</p>
            <p className="mt-3 leading-relaxed text-foreground/75">
              One hour by video, one buyer at a time. Includes the free One Chat folder. You need a paid Claude plan already active.
            </p>
            <p className="mb-8 mt-7">
              <span className="font-display text-4xl font-semibold tabular-nums">$99</span>
              <span className="text-foreground/75"> or {inrPrice(productForSale("live-call"))} in India</span>
            </p>
            <Link to={LIVE_CALL.path} className="btn btn-main mt-auto">
              See the call <BtnArrow />
            </Link>
          </div>
          <div>
            <h3 className="t-name">We are done when both of these are true</h3>
            <ol className="mt-4 list-decimal space-y-3 pl-5 leading-relaxed">
              {CALL_WORKING.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
            <p className="mt-6 border-t border-foreground/15 pt-5 leading-relaxed text-foreground/75">{CALL_REFUND}</p>
            <p className="mt-4 leading-relaxed">{CALL_CREDIT}</p>
          </div>
        </article>

        <div className="mt-16 grid gap-12 md:mt-24 md:grid-cols-3">
          <div>
            <h2 className="t-name">Installed for your whole company</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">That is SIGHT, the full system I run my own companies on, sold by Up N Running. {SIGHT_PRICE.line} {SIGHT_PRICE.terms} {SIGHT_PRICE.founding}</p>
            <a href={SIGHT_URL} className="link mt-4 inline-block py-1 font-semibold">
              See SIGHT
            </a>
          </div>
          <div>
            <h2 className="t-name">Free</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">The AI Sight course is free on YouTube, and so is its workbook.</p>
            <p className="mt-4 flex gap-6">
              <Link to="/courses" className="link py-1 font-semibold">
                The course
              </Link>
              <Link to="/workbook" className="link py-1 font-semibold">
                The workbook
              </Link>
            </p>
          </div>
          <div>
            <h2 className="t-name">Before you buy</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Everything is digital, so nothing is posted. Sold by {SELLER.legalName}, trading as {SELLER.tradeName}.
            </p>
            <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
              {[["/terms", "Terms"], ["/refund-policy", "Refunds"], ["/delivery", "Delivery"], ["/contact", "Contact details"]].map(([to, label]) => (
                <Link key={to} to={to} className="link py-1 font-semibold">
                  {label}
                </Link>
              ))}
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export default Products;

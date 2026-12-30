import { Link } from "react-router-dom";
import { BUSINESS_PACK, CATALOG, ONE_CHAT, SINGLY, PACK_SAVING } from "@/lib/catalog";
import { inrPrice, productForSale } from "@/lib/productsForSale";
import { usePage } from "@/lib/usePage";
import { ByCurrency, useProductView } from "@/tracking";
import { NotOnSale, priceOf, PriceTag, StickyBuy } from "@/components/Buy";
import { Faq } from "@/components/Faq";
import { ClaudePrompt, FirstBuy, GetIt, PageTop } from "@/components/PageParts";
import { Rise } from "@/components/motion";

/** One price in the lists below: rupees alone in India, dollars with the rupees under them elsewhere. The empty line keeps the row's height. */
const ListPrice = ({ usd, inr, className = "" }: { usd: string; inr: string; className?: string }) => (
  <>
    <ByCurrency usd={usd} inr={inr} className={`list-price ${className}`} />
    <ByCurrency usd={inr} inr={"\u00a0"} className="block text-sm font-normal text-muted-foreground" />
  </>
);

/** The steps and who covers them are the guide's own gap map, page 7. */
type Cover = "product" | "partly" | "guide";
const STEPS: [string, [string, Cover][]][] = [
  ["Decide", [["Choose the problem", "partly"], ["Write the offer", "partly"], ["Set the price", "product"], ["Pick a name", "guide"], ["Business and tax basics", "guide"]]],
  ["Build", [["Put up the page", "guide"], ["Take the money", "guide"], ["Deliver", "guide"], ["Email", "guide"]]],
  ["Sell", [["Make content", "partly"], ["Answer comments and messages", "product"], ["Find the first ten customers", "guide"], ["Track it", "partly"], ["Run the first ads", "product"]]],
  ["Keep going", [["Support", "partly"], ["Refunds", "guide"], ["Money records", "guide"], ["Run it day to day", "product"], ["Hire or automate", "guide"]]],
];
/** The number of the first step in each group. */
const FROM = STEPS.map((_, g) => 1 + STEPS.slice(0, g).reduce((n, [, steps]) => n + steps.length, 0));

const COVER: Record<Cover, { label: string; look: string }> = {
  guide: { label: "Only in the guide", look: "bg-[hsl(39_90%_61%)] text-[hsl(220_12%_10%)]" },
  partly: { label: "Partly in a product", look: "shadow-[inset_0_0_0_1.5px_hsl(39_90%_61%)]" },
  product: { label: "In a product", look: "bg-white/25" },
};

const FILES: [string, string][] = [
  ["Tools, rules and gap map", "What each tool costs, with the page it was read on. Prices checked on 25 December 2026."],
  ["Connection map", "How the parts join, and how to test each join."],
  ["Twelve prompts", "For the steps the products leave out or only touch. Every one was tested on a made-up business."],
  ["Business sheet", "People, orders, costs, months, support and changes, in one spreadsheet."],
  ["Launch checklist", "What to go through before the first stranger pays."],
];

const BusinessPack = () => {
  const p = BUSINESS_PACK;
  usePage(p.path);
  useProductView(p.id);
  return (
    <>
      <PageTop
        tone="on-morning"
        title="All five products,"
        behind="and the steps they leave out."
        lead={<p>I counted 19 steps from no idea to a business that runs. With the free One Chat folder, the five products cover four of them, touch five and leave ten out. This pack adds the guide for those ten.</p>}
        aside={
          <div className="relative mx-auto h-[24rem] w-full max-w-[440px] md:h-[33rem]">
            <img src="/media/page-missing-pieces.webp" alt="Page 8 of the guide: follow one buyer, from a reel or an ad to your page, the checkout and the emails" width={700} height={950} className="absolute right-0 top-10 w-[56%] rotate-[7deg] rounded-lg shadow-[0_30px_60px_-20px_rgb(80_50_0/0.5)]" />
            <img src={p.image.src} alt={p.image.alt} width={700} height={950} fetchPriority="high" className="settle absolute left-0 top-2 w-[62%] -rotate-[5deg] rounded-lg shadow-[0_30px_60px_-18px_rgb(80_50_0/0.6)]" />
          </div>
        }
      >
        <FirstBuy id={p.id} />
        <p className="mt-6 max-w-[50ch] leading-relaxed text-muted-foreground">
          {PACK_SAVING && `${PACK_SAVING} `}The guide comes only in the pack.
        </p>
      </PageTop>

      <section className="px-2 sm:px-3">
        <div className="panel on-night">
          <div className="wrap band">
            <h2 className="t-title max-w-[18ch]">The 19 steps, and who covers each one.</h2>
            <ul className="mt-7 flex flex-wrap gap-x-7 gap-y-3 text-muted-foreground">
              {(Object.keys(COVER) as Cover[]).map((c) => (
                <li key={c} className="flex items-center gap-2.5">
                  <span aria-hidden="true" className={`h-4 w-4 rounded-full ${COVER[c].look}`} />
                  {COVER[c].label}
                </li>
              ))}
            </ul>
            <div className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
              {STEPS.map(([group, steps], g) => (
                <div key={group}>
                  <h3 className="t-name">{group}</h3>
                  <ol start={FROM[g]} className="mt-5">
                    {steps.map(([step, cover], i) => (
                      <li key={step} className="flex items-center gap-4 border-t border-border py-3.5">
                        <span aria-hidden="true" className={`grid h-10 w-10 shrink-0 place-items-center rounded-full font-semibold tabular-nums ${COVER[cover].look}`}>
                          {FROM[g] + i}
                        </span>
                        <span className="leading-snug">
                          {step}
                          <span className="sr-only">. {COVER[cover].label}.</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap band">
        <h2 className="t-title max-w-[18ch]">The new part: The Missing Pieces.</h2>
        <p className="t-lead mt-5">
          A 41-page guide. For each step: what to do, which tool, a free or cheaper choice, the cost, what it hands to the next step, and how you know it is done. It ends with a plan for the first month.
        </p>
        <h3 className="t-name mt-14">Five files come with it</h3>
        <ul className="mt-6 grid gap-4 md:grid-cols-6">
          {FILES.map(([name, text], i) => (
            <li key={name} className={`panel p-7 sm:p-9 ${["bg-[#FBE7B8] md:col-span-3", "bg-[#CFE6E2] md:col-span-3", "on-plum md:col-span-2", "bg-[#E4E7E1] md:col-span-2", "bg-[#F1DCE7] md:col-span-2"][i]}`}>
              <Rise>
                <h4 className="t-name">{name}</h4>
                <p className={`mt-3 leading-relaxed ${i === 2 ? "text-muted-foreground" : "text-foreground/80"}`}>{text}</p>
              </Rise>
            </li>
          ))}
        </ul>
        <p className="t-lead mt-8">The sheet and all twelve prompts also come filled in for one made-up business, so you can see what finished looks like.</p>
      </section>

      <section className="bg-paper">
        <div className="wrap band grid gap-10 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14">
          <div>
            <h2 className="t-title">And the five products.</h2>
            <p className="t-lead mt-5">Each has its own page and price. The One Chat folder, free for everyone, is in the zip too. The guide tells you which one to open, and when.</p>
          </div>
          <div>
            <ul>
              {Object.values(CATALOG).map((item) => (
                <li key={item.id} className="flex items-baseline justify-between gap-6 border-t border-border py-6">
                  <div>
                    <h3 className="t-name">
                      <Link to={item.path} className="hover:underline hover:underline-offset-4">
                        {item.name}
                      </Link>
                    </h3>
                    <p className="mt-1.5 max-w-[46ch] leading-relaxed text-muted-foreground">{item.inside}.</p>
                  </div>
                  <p className="shrink-0 text-right">
                    <ListPrice usd={priceOf(item.id)} inr={inrPrice(productForSale(item.id))} className="font-display text-2xl font-semibold tabular-nums" />
                    <NotOnSale id={item.id} />
                  </p>
                </li>
              ))}
              <li className="flex items-baseline justify-between gap-6 border-t border-border py-6">
                <div>
                  <h3 className="t-name">
                    <Link to={ONE_CHAT.path} className="hover:underline hover:underline-offset-4">
                      {ONE_CHAT.name}
                    </Link>
                  </h3>
                  <p className="mt-1.5 max-w-[46ch] leading-relaxed text-muted-foreground">{ONE_CHAT.inside}.</p>
                </div>
                <p className="shrink-0 font-display text-2xl font-semibold">{priceOf(ONE_CHAT.id)}</p>
              </li>
            </ul>
            <dl className="border-t-2 border-foreground pt-5 text-lg">
              {[
                ...(PACK_SAVING ? [["The five, one by one", SINGLY.usd, SINGLY.inr]] : []),
                ["The pack, with the guide", priceOf(p.id), inrPrice(productForSale(p.id))],
              ].map(([label, usd, inr], i) => (
                <div key={label} className={`flex items-baseline justify-between gap-6 py-2 ${i || !PACK_SAVING ? "font-semibold" : ""}`}>
                  <dt>{label}</dt>
                  <dd className="shrink-0 text-right tabular-nums">
                    <ListPrice usd={usd} inr={inr} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="wrap band grid gap-8 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14">
        <h2 className="t-title">What is not in it</h2>
        <dl className="space-y-7">
          {[
            ["The First Job Call", "The hour with me is separate."],
            ["Tools you pay other companies for", "The One Chat setup needs a paid Claude plan. Ads cost whatever you decide to spend. A domain, a page and a mailbox cost money too. The guide lists the prices and the free choices."],
            ["Tax or legal advice", "Those pages are a starting point for a talk with an accountant."],
          ].map(([t, d]) => (
            <div key={t}>
              <dt className="text-lg font-semibold">{t}</dt>
              <dd className="mt-1 leading-relaxed text-muted-foreground">{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      <GetIt id={p.id} title="The guide, its five files and the five products" text="One zip folder, with the free One Chat folder in it too. Open the guide first: it tells you which file to use at each step.">
        <ClaudePrompt does="It finds the next step you are missing and does it with you." className="mt-6" />
      </GetIt>

      <section className="wrap grid gap-8 pb-24 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14 md:pb-36">
        <h2 className="t-title">Before you pay</h2>
        <Faq
          items={[
            { q: "Will I make money with this?", a: "I can't tell you that, and neither does the guide. Nobody knows if yours will sell until strangers pay." },
            { q: "I have no idea yet. Is this for me?", a: "Yes. Step one is finding a problem people already pay to solve, and the first prompt starts from your own work and the people you know." },
            { q: "I already sell. What do I do with it?", a: "Open the gap map and go straight to the steps you skipped." },
            { q: "Can I buy only the guide?", a: "No. It comes only in the pack, because it keeps pointing to files in the products." },
            { q: "How do refunds work?", a: <>Ask within 24 hours of paying and I refund the <PriceTag id={p.id} /> in full. Your access to the whole pack ends when you are refunded.</> },
          ]}
        />
      </section>

      <StickyBuy product={p.id} name={p.name} after="first-buy" />
    </>
  );
};

export default BusinessPack;

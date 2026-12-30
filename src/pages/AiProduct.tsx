import { CATALOG } from "@/lib/catalog";
import { usePage } from "@/lib/usePage";
import { useProductView } from "@/tracking";
import { Answer } from "@/components/Answer";
import { PriceTag, StickyBuy } from "@/components/Buy";
import { Faq } from "@/components/Faq";
import { ClaudePrompt, FirstBuy, GetIt, OtherProducts, PageTop } from "@/components/PageParts";
import { Rise } from "@/components/motion";

/** Every figure here is in the book's source table (Sight job caf817d9, out/source-table.xlsx), read from Trikaal's own orders. */
const CHAPTERS: [string, string][] = [
  ["Pick something people already pay for", "A yes or no on your idea"],
  ["The free first step", "One free thing that leads to a price"],
  ["The price ladder", "Prices, and the most you can pay for a buyer"],
  ["First ads", "One message, three ads, a limit"],
  ["What sold", "A sales log you can trust"],
  ["What lost money, and why", "Your stop rules, written down"],
  ["The first month, today", "Dates in your calendar"],
];

const FILES: [string, string][] = [
  ["Idea check", "Proof that people already pay for it, or a reason to change the idea."],
  ["Free step planner", "One finished thing a stranger can judge in five minutes."],
  ["Price ladder", "A spreadsheet: your prices, what each sale leaves you, the most a buyer may cost."],
  ["Ad test sheet", "A daily log that tells you to stop, wait, hold or raise."],
  ["Five prompts", "They fill in the other four files for your product, in any chat assistant."],
];

const AiProduct = () => {
  const p = CATALOG["ai-product"];
  usePage(p.path);
  useProductView(p.id);
  return (
    <>
      <PageTop
        film={p.id}
        tone="on-plum"
        title="Build an AI product"
        behind="strangers pay for."
        lead={<p>You can make things with AI. You have not yet sold one to somebody who owes you nothing. This book is about that gap.</p>}
        aside={
          <div className="relative mx-auto h-[24rem] w-full max-w-[440px] md:h-[33rem]">
            <img src="/media/page-ai-product.webp" alt="Page 24 of the long version: write one message, and make three ads of it" width={700} height={950} className="absolute right-0 top-10 w-[56%] rotate-[7deg] rounded-lg shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)]" />
            <img src={p.image.src} alt={p.image.alt} width={700} height={950} fetchPriority="high" className="settle absolute left-0 top-2 w-[62%] -rotate-[5deg] rounded-lg shadow-[0_30px_60px_-18px_rgb(0_0_0/0.65)] ring-1 ring-white/10" />
          </div>
        }
      >
        <FirstBuy id={p.id} />
      </PageTop>

      <Answer path={p.path} />

      <section className="wrap band">
        <p className="lit max-w-[24ch] font-display text-[clamp(2rem,1.2rem+3.4vw,4.2rem)] font-semibold leading-[1.06]">
          The first stranger paid on 4 September 2026, thirteen minutes after they got the free part.
        </p>
        <div className="mt-10 grid gap-8 text-lg leading-relaxed text-muted-foreground md:mt-14 md:grid-cols-2 md:gap-16">
          <p>
            I sell a product called Trikaal. People enter their birth details and get an astrology reading written by AI. In 112 days, 180 people paid for it, and most came through an ad.
          </p>
          <p>
            There were also weeks when the ads cost more than the sales brought in. Those weeks are in the book, with the dates, the prices and what I would do differently. I use Trikaal because I have its real numbers. You do not need to care about astrology.
          </p>
        </div>
      </section>

      <section id="chapters" className="bg-paper">
        <div className="wrap band grid gap-10 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14">
          <div>
            <div className="md:sticky md:top-32">
              <h2 className="t-title">Seven steps. Each one ends with something finished.</h2>
              <p className="t-lead mt-5">The guide is 47 pages. The long version says the same with more detail, in 44. If you only have an hour, read step six first.</p>
            </div>
          </div>
          <ol>
            {CHAPTERS.map(([name, done], i) => (
              <li key={name} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 border-t border-border py-6 last:border-b md:grid-cols-[5rem_minmax(0,1fr)] md:py-8">
                <span aria-hidden="true" className="font-display text-3xl font-semibold leading-none text-brand tabular-nums md:text-4xl">
                  {i + 1}
                </span>
                <div>
                  <h3 className="t-name">{name}</h3>
                  <p className="mt-1.5 text-lg text-muted-foreground">You finish with: {done.charAt(0).toLowerCase() + done.slice(1)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap band">
        <h2 className="t-title max-w-[18ch]">Five files, so you do it instead of reading about it.</h2>
        <ul className="mt-10 grid gap-4 md:mt-14 md:grid-cols-6">
          {FILES.map(([name, text], i) => (
            <li key={name} className={`panel p-7 sm:p-9 ${["bg-[#F1DCE7] md:col-span-3", "bg-[#FBE7B8] md:col-span-3", "bg-[#CFE6E2] md:col-span-2", "bg-[#E4E7E1] md:col-span-2", "on-plum md:col-span-2"][i]}`}>
              <Rise>
                <h3 className="t-name">{name}</h3>
                <p className={`mt-3 leading-relaxed ${i === 4 ? "text-muted-foreground" : "text-foreground/80"}`}>{text}</p>
              </Rise>
            </li>
          ))}
        </ul>
        <p className="t-lead mt-8">Every file also comes filled in for a made-up product, so you can see what a finished one looks like. A table shows where I read each number in the guide.</p>
      </section>

      <GetIt id={p.id} title="The guide and the five files" text="One zip folder: the 47-page guide, the long version, the five files and the filled-in example. Read the guide in an evening, then start with the idea check.">
        <ClaudePrompt does="It does the idea check with you." className="mt-6" />
      </GetIt>

      <section className="wrap grid gap-8 pb-24 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14 md:pb-36">
        <h2 className="t-title">Before you pay</h2>
        <Faq
          items={[
            { q: "Will I make money with this?", a: "I can't tell you that, and the book doesn't either. My numbers are what happened to me, once, with one product, mostly in India. Yours will differ." },
            { q: "Do I need to be able to code?", a: "You need to be able to make something with AI, by any route. The book is about selling it, not building it." },
            { q: "Is this about astrology?", a: "No. Trikaal is the example all the way through. The book makes no claim about whether astrology is true, and it does not explain how Trikaal writes its readings." },
            { q: "Do I need a paid AI plan?", a: "No. The prompts work in any capable chat assistant, and you can also fill in every file by hand." },
            { q: "How do refunds work?", a: <>Ask within 24 hours of paying and I refund the <PriceTag id={p.id} /> in full. Your access ends when you are refunded.</> },
          ]}
        />
      </section>

      <OtherProducts not={p.id} />
      <StickyBuy product={p.id} name={p.name} after="first-buy" />
    </>
  );
};

export default AiProduct;

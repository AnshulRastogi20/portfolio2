import { CATALOG } from "@/lib/catalog";
import { usePage } from "@/lib/usePage";
import { useProductView } from "@/tracking";
import { Answer } from "@/components/Answer";
import { PriceTag, StickyBuy } from "@/components/Buy";
import { Faq } from "@/components/Faq";
import { ClaudePrompt, FirstBuy, GetIt, OtherProducts, PageTop } from "@/components/PageParts";

/** The path and the flows are the book's own (Sight job 655be98f). All ten businesses are invented, and the page says so. */
const PATH: [string, string, string][] = [
  ["The right person comments", "Your reel shows the price, the problem or the process.", "A funny reel fills the comments with people who will never buy."],
  ["Your public reply tells them where to look", "One short line, posted after the message has gone.", "People who don't follow you never look in message requests."],
  ["Your one message arrives", "It gives everything the reel promised, then asks one easy question.", "It says \"link below\" and stops."],
  ["They answer", "Their answer opens 24 hours in which you can write back.", "Nothing to answer. The chat ends, and you can't write again."],
  ["You send the next step", "One link: book, order or pay.", "Three links and a paragraph. They'll do it later, and later never comes."],
  ["A person takes over", "You, with their answer in front of you.", "The machine keeps talking after they asked a real question."],
];

const FLOWS: [string, string, string][] = [
  ["Hair salon", "GLOSS", "A fixed price and an open calendar"],
  ["Career coach", "PIVOT", "One good question before a paid call"],
  ["Dental clinic", "VISIT", "Health, where the chat has to stop"],
  ["Online shop", "LINEN", "A doubt about fit before an order"],
  ["Restaurant", "TABLE", "A decision for this week"],
  ["Web design agency", "AUDIT", "A slow sale that starts with proof"],
  ["Pilates studio", "BEGINNER", "Nervous first-timers"],
  ["Estate agent", "MAPLE", "One listing at a time, then a phone call"],
  ["Custom cake baker", "TIER", "A date you must confirm by hand"],
  ["Plumber", "LEAK", "Urgent, local, needs a photo"],
];

const them = "ml-auto rounded-br-md bg-[hsl(39_90%_61%)] text-[hsl(220_12%_10%)]";
const you = "rounded-bl-md bg-white text-[hsl(220_12%_10%)]";
const CHAT: [string, string][] = [
  [them, "GLOSS"],
  [you, "Hi, this is the automatic reply from Luma Hair. A gloss is $85 and takes about 50 minutes, blow-dry included."],
  [you, "What suits you better, a weekday or a Saturday?"],
  [them, "Saturday if you have one"],
  [you, "Mia here. I have 10:30 or 2. Which one shall I hold?"],
];

const CommentToCustomer = () => {
  const p = CATALOG["comment-to-customer"];
  usePage(p.path);
  useProductView(p.id);
  return (
    <>
      <PageTop
        film={p.id}
        tone="on-teal"
        title="They commented."
        behind="Now make it a sale."
        lead={<p>Turn a comment on your reel into a conversation, and the conversation into a sale. Ten message flows, already written.</p>}
        aside={
          <figure className="mx-auto w-full max-w-[420px]">
            <ol className="space-y-2.5">
              {CHAT.map(([side, text], i) => (
                <li key={text} style={{ animationDelay: `${600 + i * 650}ms` }} className={`arrive w-fit max-w-[84%] rounded-[1.3rem] px-5 py-3 leading-snug shadow-[0_14px_30px_-20px_rgb(0_0_0/0.6)] md:text-lg ${side}`}>
                  {text}
                </li>
              ))}
            </ol>
            <figcaption className="mt-4 text-sm text-muted-foreground">From the first of the ten flows. Luma Hair is made up.</figcaption>
          </figure>
        }
      >
        <FirstBuy id={p.id} />
      </PageTop>

      <Answer path={p.path} />

      <section id="path" className="wrap band">
        <h2 className="t-title max-w-[20ch]">A comment is a hand going up. Here is where it gets lost.</h2>
        <ol className="mt-12 grid gap-4 md:mt-16 md:grid-cols-2">
          {PATH.map(([step, right, wrong], i) => (
            <li key={step} className="panel bg-paper p-7 sm:p-9">
              <h3 className="t-name flex gap-3">
                <span aria-hidden="true" className="text-brand tabular-nums">
                  {i + 1}
                </span>
                {step}
              </h3>
              <p className="mt-3 text-lg leading-relaxed">{right}</p>
              <p className="mt-4 border-t border-border pt-4 leading-relaxed text-muted-foreground">
                <span className="font-semibold text-foreground">Where it breaks: </span>
                {wrong}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="px-2 sm:px-3">
        <div className="panel on-plum">
          <div className="wrap band">
            <h2 className="t-title max-w-[18ch]">Ten flows. Pick the closest one and swap in your facts.</h2>
            <p className="t-lead mt-5">Each has the reel to film, the word to use, the messages to send and the moment you step in yourself. All ten businesses are invented.</p>
            <ul className="mt-12 grid gap-x-12 md:mt-16 md:grid-cols-2">
              {FLOWS.map(([business, word, forWhom]) => (
                <li key={word} className="flex items-baseline justify-between gap-6 border-t border-border py-5">
                  <span>
                    <span className="block text-lg font-semibold">{business}</span>
                    <span className="text-muted-foreground">{forWhom}</span>
                  </span>
                  <span className="shrink-0 font-display text-xl font-semibold text-brand md:text-2xl">{word}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="wrap band grid items-center gap-12 md:grid-cols-2 md:gap-16">
        <figure className="panel bg-[#CFE6E2] px-8 pt-10 sm:px-14 sm:pt-14">
          <div className="h-[24rem] overflow-hidden rounded-t-xl shadow-[0_-10px_50px_-20px_rgb(0_40_40/0.5)] md:h-[30rem]">
            <img src="/media/page-comment.webp" alt="Page 18 of the long version: the finished messages for a hair salon" width={760} height={1075} loading="lazy" decoding="async" className="w-full" />
          </div>
        </figure>
        <div>
          <h2 className="t-title">What you get</h2>
          <dl className="mt-8 space-y-7">
            {[
              ["The guide, 52 pages", "How to film for a buyer, choose the word, write the first message and know when to step in. With Meta's rules in plain words."],
              ["The long version, 40 pages", "The same with more detail, and the set-up steps for Socioverse, for any other tool, or for none."],
              ["The ten flows, ready to copy", "Every message as text you can paste."],
              ["The rewrite prompt", "Give it your business and it rewrites a flow for you, in any chat assistant."],
              ["A checklist and a weekly sheet", "What to check before a reel goes out, and one line to fill in each week."],
              ["The sources and my tests", "Where each number and rule was read, and what happened when I tested the flows and the prompt."],
            ].map(([t, d]) => (
              <div key={t}>
                <dt className="text-lg font-semibold">{t}</dt>
                <dd className="mt-1 leading-relaxed text-muted-foreground">{d}</dd>
              </div>
            ))}
          </dl>
          <ClaudePrompt does="It writes your own flow with you." className="mt-7" />
        </div>
      </section>

      <GetIt id={p.id} title="The guide, the ten flows and the prompt" text="One zip folder. Pick one flow. Film one reel this week. When the first real person answers your question, close the book and talk to them." />

      <section className="wrap grid gap-8 pb-24 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14 md:pb-36">
        <h2 className="t-title">Before you pay</h2>
        <Faq
          items={[
            { q: "Do I need a special tool?", a: "No. You can answer by hand, or use any tool that replies to comments. The book also shows how to set it up in Socioverse, which I built and which has a free plan." },
            { q: "Have these flows been used on real customers?", a: "Not yet. On 24 December 2026 each one was checked offline against Socioverse's own builder and read against Meta's messaging rules. None has been sent to a real person." },
            { q: "Will it get me more views or sales?", a: "It won't get you more views, and I don't promise a number of sales. I don't have an honest figure to give you, so there isn't one." },
            { q: "Can I get this for free somewhere?", a: "Parts of it, yes. Socioverse has free guides on this subject, and the book names them and says what each one covers." },
            { q: "How do refunds work?", a: <>Ask within 24 hours of paying and I refund the <PriceTag id={p.id} /> in full. Your access ends when you are refunded.</> },
          ]}
        />
      </section>

      <OtherProducts not={p.id} />
      <StickyBuy product={p.id} name={p.name} after="first-buy" />
    </>
  );
};

export default CommentToCustomer;

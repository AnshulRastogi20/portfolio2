import { CATALOG } from "@/lib/catalog";
import { usePage } from "@/lib/usePage";
import { useProductView } from "@/tracking";
import { Answer } from "@/components/Answer";
import { PriceTag, StickyBuy } from "@/components/Buy";
import { Faq } from "@/components/Faq";
import { BookPages, ClaudePrompt, FirstBuy, GetIt, NotFor, OtherProducts, PageTop, type BookPage } from "@/components/PageParts";
import { Rise } from "@/components/motion";

/**
 * Every number is in the guide with its dates (pages 5 to 9, 18, 26 and 34), read from Search Console for socioverse.io on 25 December 2026.
 * The owner's own line on what he did not pay for is on page 5. He has run Meta ads for Socioverse, so never write "no ads".
 */
const NOT_PAID = ["No Google Ads.", "No paid backlinks.", "No paid articles.", "No SEO person."];

const PAGES: BookPage[] = [
  { src: "/media/zero-to-50-year.webp", alt: "Page 7: my real Search Console graph for 2026, with five moments marked", title: "My year, spike included", text: "I marked what I can explain and what I can't. One jump was mostly Algeria, and it passed." },
  { src: "/media/zero-to-50-tool.webp", alt: "Page 18: 12 clicks up to 12 September, 247 clicks in the next 28 days", title: "The tool nobody found", text: "It sat under a wall of text. I moved it to the top. The dates line up, and I say why that is not proof." },
  { src: "/media/zero-to-50-answer.webp", alt: "Page 26: clicks for every 1,000 times shown went from 8 to 4 to 12", title: "The answer that cost me clicks", text: "I gave the whole answer in the first line, so nobody came. Then I rewrote it." },
  { src: "/media/zero-to-50-compare.webp", alt: "Page 34: 45 comparison pages got 28 clicks, and 35 of them got none", title: "45 pages, 28 clicks", text: "Weeks of work I'd skip now. If I started again, I'd write two and wait a month." },
];

const PARTS: [string, string][] = [
  ["Pick a search", "One search, scored, that a small site can still win"],
  ["Build the tool", "One small free tool that does the job people typed"],
  ["Make it readable", "Pages with their words in the code, checked in two minutes each"],
  ["Earn the click", "A better title, and an answer that still leaves a reason to come"],
  ["Link it and check it", "Links in, a link on, and five checks after every change"],
  ["Read it weekly", "Twenty minutes, and one job for the week"],
  ["What I'd skip", "The work that brought me almost nothing"],
  ["Your first month", "One small job for each day"],
];

const FILES: [string, string][] = [
  ["Start here", "Which file to open on which day. Two minutes."],
  ["SEO sheets", "Search picker, weekly review, change log and the day-by-day plan. My own filled ones are inside."],
  ["Page brief", "Thirteen lines to fill in before you build anything."],
  ["Six prompts", "Find searches, build the tool, fill the brief, write titles and answers, read your week. For any AI chat."],
  ["Page check", "Paste one page's code. It says Fix, Look or Fine. Nothing leaves your computer."],
  ["Site check", "Checks up to 60 pages at once. An AI coding assistant can run it for you."],
];
const TRAYS = ["bg-[#CFE6E2]", "bg-[#FBE7B8]", "bg-[#E4E7E1]", "on-plum", "bg-[#F1DCE7]", "bg-[#CFE6E2]"];

const ZeroTo50 = () => {
  const p = CATALOG["zero-to-50"];
  usePage(p.path);
  useProductView(p.id);
  return (
    <>
      <PageTop
        film={p.id}
        tone="on-teal"
        title="4 Google clicks in January."
        behind="About 49 a day in December."
        lead={<p>One small site, and only me working on it. This is what I did, what didn't work, and the files to try it on yours.</p>}
        aside={
          <div className="relative mx-auto h-[24rem] w-full max-w-[440px] md:h-[33rem]">
            <img src="/media/page-zero-to-50.webp" alt="Page 8: the free tool got 2,315 clicks, the article got 339" width={700} height={950} className="absolute right-0 top-10 w-[56%] rotate-[7deg] rounded-lg shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)]" />
            <img src={p.image.src} alt={p.image.alt} width={700} height={950} fetchPriority="high" className="settle absolute left-0 top-2 w-[62%] -rotate-[5deg] rounded-lg shadow-[0_30px_60px_-18px_rgb(0_0_0/0.65)] ring-1 ring-white/10" />
          </div>
        }
      >
        <FirstBuy id={p.id} />
      </PageTop>

      <Answer path={p.path} />

      <section className="wrap band">
        <p className="lit max-w-[24ch] font-display text-[clamp(2rem,1.2rem+3.4vw,4.2rem)] font-semibold leading-[1.06]">{NOT_PAID.join(" ")}</p>
        <div className="mt-10 grid gap-8 text-lg leading-relaxed text-muted-foreground md:mt-14 md:grid-cols-2 md:gap-16">
          <p>
            From 2 January to 23 December 2026, Google sent 4,452 unpaid clicks to Socioverse, the software I built. January had 4. November, my last full month, had 1,676. Those are Search Console's own numbers.
          </p>
          <p>
            I have run Meta ads for Socioverse. They are not in these numbers. A click is not a sale either: it is one person looking. The guide is about that first step, getting the right strangers to your door.
          </p>
        </div>
      </section>

      <BookPages title="Four real pages from the guide." text="My own screens and numbers, with the dates on them. The parts that failed are in there too." pages={PAGES} />

      <section id="way" className="wrap band grid gap-10 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14">
        <div>
          <div className="md:sticky md:top-32">
            <h2 className="t-title">Eight parts, one idea on each page.</h2>
            <p className="t-lead mt-5">42 pages, mostly pictures. Short on time? Do days 1, 7 and 15 of the plan.</p>
          </div>
        </div>
        <ol>
          {PARTS.map(([name, text], i) => (
            <li key={name} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 border-t border-border py-6 last:border-b md:grid-cols-[5rem_minmax(0,1fr)] md:py-7">
              <span aria-hidden="true" className="font-display text-3xl font-semibold leading-none text-brand tabular-nums md:text-4xl">
                {i + 1}
              </span>
              <div>
                <h3 className="t-name">{name}</h3>
                <p className="mt-1.5 text-lg text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap pb-24 md:pb-36">
        <h2 className="t-title max-w-[18ch]">Six files that do the boring parts.</h2>
        <ul className="mt-10 grid gap-4 md:mt-14 md:grid-cols-3">
          {FILES.map(([name, text], i) => (
            <li key={name} className={`panel p-7 sm:p-9 ${TRAYS[i]}`}>
              <Rise>
                <h3 className="t-name">{name}</h3>
                <p className={`mt-3 leading-relaxed ${TRAYS[i] === "on-plum" ? "text-muted-foreground" : "text-foreground/80"}`}>{text}</p>
              </Rise>
            </li>
          ))}
        </ul>
        <p className="t-lead mt-8">I ran the sheets and both checks on my own site, www.socioverse.io.</p>
      </section>

      <NotFor />

      <GetIt id={p.id} title="The guide and the six files" text="One zip folder with a 42-page PDF, the six files and a table of where I read each number. Read it in an evening, then check your homepage.">
        <ClaudePrompt does="It reads your site, picks one page and writes the new words with you." className="mt-6" />
      </GetIt>

      <section className="wrap grid gap-8 pb-24 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14 md:pb-36">
        <h2 className="t-title">Before you pay</h2>
        <Faq
          items={[
            { q: "Will I get 50 clicks a day?", a: "I can't tell you that. It is what happened on one site in one year. Where you rank and how many people come is up to Google, and Google promises nobody a place." },
            { q: "How long does it take?", a: "The plan covers one month, and that only sets it up. Google can take weeks to notice a change. My free tool started bringing people in September." },
            { q: "Do I need to be able to code?", a: "No. The page check and the sheets need none. To build the free tool you paste a prompt into an AI chat, and an AI coding assistant can run the site check." },
            { q: "Do I need a paid AI plan?", a: "Not for the guide, the sheets or the six prompts. Only the Claude Code prompt needs one." },
            { q: "Is this about ads?", a: "No. It is only about unpaid Google clicks. Finding out what is wrong with your ads is a separate kit." },
            { q: "How do refunds work?", a: <>Ask within 24 hours of paying and I refund the <PriceTag id={p.id} /> in full. Your access ends when you are refunded.</> },
          ]}
        />
      </section>

      <OtherProducts not={p.id} />
      <StickyBuy product={p.id} name={p.name} after="first-buy" />
    </>
  );
};

export default ZeroTo50;

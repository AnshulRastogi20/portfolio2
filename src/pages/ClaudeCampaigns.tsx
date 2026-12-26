import { CATALOG } from "@/lib/catalog";
import { usePage } from "@/lib/usePage";
import { useProductView } from "@/tracking";
import { Answer } from "@/components/Answer";
import { priceOf, StickyBuy } from "@/components/Buy";
import { Faq } from "@/components/Faq";
import { BookPages, ClaudePrompt, FirstBuy, GetIt, NotFor, OtherProducts, PageTop, type BookPage } from "@/components/PageParts";
import { Rise } from "@/components/motion";

/**
 * /ads-with-claude. Every number is in the guide (pages 1, 2, 5, 17, 25 and 29) and its sources.xlsx. Sales are from Trikaal's own orders, ad
 * links only, refunds taken out, and never Meta's count; money back is sales, never profit. The examples are the video course and Trikaal only.
 * The file and picture names avoid the word "ads", because ad blockers hide such files.
 */
const PAGES: BookPage[] = [
  { src: "/media/campaigns-apps.webp", alt: "Page 25: by 27 August, 94 of every 100 rupees went to other apps and games", title: "Where my money went", text: "I had left one box ticked. On 27 August, 94 of every 100 rupees went to other apps and games." },
  { src: "/media/campaigns-leads.webp", alt: "Page 17: 373 free readings brought 5 sales, then 21 sales the week after I asked for sales", title: "Cheap leads fooled me", text: "373 people took the free part in one week. Five bought. What I changed, and the week after it." },
  { src: "/media/campaigns-picture.webp", alt: "Page 29: a screen recording brought 4 sales, a still picture brought 31", title: "A plain picture beat my video", text: "Both real ads, side by side, with what each one cost and what came back." },
  { src: "/media/campaigns-audit.webp", alt: "Page 16: what my audit prompt found on my own ad account", title: "What Claude found", text: "I ran the audit prompt on my own account. It read everything and changed nothing." },
];

const ORDER: [string, string][] = [
  ["Accounts and a limit", "What to set up first, and a ceiling that pauses every ad when you reach it"],
  ["Prove a purchase", "Six things to see before you pay for one ad"],
  ["Connect Claude", "Step by step, with three locks before it can touch money"],
  ["One sales campaign", "My settings, box by box, and when I would break my own rule"],
  ["Shut the junk door", "Where to switch off other apps and games, and how to check it stayed off"],
  ["Read. Raise. Stop.", "Two minutes a day, one real look a week, and stop rules you write before you spend"],
];

const CLAUDE = ["Reads every number", "Spots what broke", "Drafts the ad text", "Builds it paused", "Fills in the weekly sheet"];
const ME = ["Set the money", "Look at every ad", "Check the claims", "Say yes, or no", "Pull the plug"];

const FILES: [string, string][] = [
  ["Account checklist", "Accounts, a spending limit and one proven purchase. Days 1 to 3."],
  ["Campaign brief", "Your settings and your ads on one page, with the words to paste for Claude."],
  ["Ads sheets", "What one sale can cost you, your ad tests, the weekly look and a log of what you changed."],
  ["Stop rules", "My numbers next to an empty column for yours. Fill it in before you switch on."],
  ["Audit prompt", "Claude checks your ad account from A to H and is told to change nothing."],
  ["Read-only settings", "A file for Claude Code, made to block the tools that can change something."],
];
const TRAYS = ["bg-[#FBE7B8]", "bg-[#CFE6E2]", "bg-[#E4E7E1]", "bg-[#F1DCE7]", "on-plum", "bg-[#FBE7B8]"];

const ClaudeCampaigns = () => {
  const p = CATALOG["ads-with-claude"];
  usePage(p.path);
  useProductView(p.id);
  return (
    <>
      <PageTop
        film={p.id}
        tone="on-amber"
        title="My first ads cost Rs 1,501."
        behind="Nobody bought."
        lead={<p>I was selling my video course. Then I changed the product and how I run ads, and Claude now does the reading and the building. This is every step, every setting and what my mistakes cost.</p>}
        aside={
          <div className="relative mx-auto h-[24rem] w-full max-w-[440px] md:h-[33rem]">
            <img src="/media/campaigns-settings.webp" alt="Page 21: my settings in Ads Manager, box by box" width={700} height={950} className="absolute right-0 top-10 w-[56%] rotate-[7deg] rounded-lg shadow-[0_30px_60px_-20px_rgb(80_50_0/0.5)]" />
            <img src={p.image.src} alt={p.image.alt} width={700} height={950} fetchPriority="high" className="settle absolute left-0 top-2 w-[62%] -rotate-[5deg] rounded-lg shadow-[0_30px_60px_-18px_rgb(80_50_0/0.6)]" />
          </div>
        }
      >
        <FirstBuy id={p.id} />
      </PageTop>

      <Answer path={p.path} />

      <section className="wrap band">
        <p className="lit max-w-[24ch] font-display text-[clamp(2rem,1.2rem+3.4vw,4.2rem)] font-semibold leading-[1.06]">I had asked Meta for visits. I&nbsp;got visits.</p>
        <div className="mt-10 grid gap-8 text-lg leading-relaxed text-muted-foreground md:mt-14 md:grid-cols-2 md:gap-16">
          <p>
            18 to 31 August 2026: 2,161 clicks, 37 taps on a buy button, no sale. In September I ran ads for Trikaal, my astrology product, with a free part first. Rs 4,740 of ads, 27 sales.
          </p>
          <p>
            By 24 December, Trikaal's ads had cost Rs 59,212 and brought back Rs 64,795 in 174 sales. That is sales, not profit: making the readings, fees and tax come out of it too. October lost money, and the guide shows that month as well.
          </p>
        </div>
        <p className="t-small mt-8 max-w-[70ch]">Ad costs are Meta's. Sales are from my own orders since 1 September, only the ones that came through an ad link, with refunds taken out. They are not Meta's count.</p>
      </section>

      <BookPages title="Four real pages from the guide." text="My own ads, my own ad account, my own orders. The account numbers are left out." pages={PAGES} />

      <section id="order" className="wrap band grid gap-10 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14">
        <div>
          <div className="md:sticky md:top-32">
            <h2 className="t-title">The order to do it in.</h2>
            <p className="t-lead mt-5">48 pages, one idea on each. The last part puts it into your first 14 days.</p>
          </div>
        </div>
        <ol>
          {ORDER.map(([name, text], i) => (
            <li key={name} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 border-t border-border py-6 last:border-b md:grid-cols-[5rem_minmax(0,1fr)] md:py-8">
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

      <section className="px-2 sm:px-3">
        <div className="panel on-night">
          <div className="wrap band">
            <h2 className="t-title max-w-[18ch]">It does the work. The money waits for my yes.</h2>
            <div className="mt-12 grid gap-12 md:mt-16 md:grid-cols-2 md:gap-16">
              {([["Claude", CLAUDE], ["Me", ME]] as const).map(([who, does]) => (
                <div key={who}>
                  <h3 className="t-name text-brand">{who}</h3>
                  <ul className="mt-5">
                    {does.map((d) => (
                      <li key={d} className="border-t border-border py-4 text-lg md:text-xl">
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap band">
        <h2 className="t-title max-w-[18ch]">Six files. All but two work without Claude.</h2>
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
        <p className="t-lead mt-8">A start sheet says which one to open on which day, and a source table says where every number was read.</p>
      </section>

      <NotFor />

      <GetIt id={p.id} title="The guide and the six files" text="One zip folder with a 48-page PDF. Start with the account checklist, before you spend anything.">
        <ClaudePrompt does="It audits your ad account and tells you what to look at first." className="mt-6" />
      </GetIt>

      <section className="wrap grid gap-8 pb-24 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14 md:pb-36">
        <h2 className="t-title">Before you pay</h2>
        <Faq
          items={[
            { q: "Will my ads make money?", a: "I can't tell you that. My ads worked for my readings and not for my course. If nobody has bought from you yet, sell five by hand first: ads do not fix an offer." },
            { q: "Which ads is this about?", a: "Meta ads: Facebook and Instagram. Google Ads and other platforms are not in it." },
            { q: "Do I need Claude?", a: "No. The checklist, the sheets and the rules work by hand. The audit prompt needs Claude Code, which comes with Claude Pro at $20 a month, paid to Anthropic. I read that price on 25 December 2026." },
            { q: "Can I connect Claude to my ad account today?", a: "Maybe not yet. Meta says some ad accounts are held back for now. My own setup is older and custom, so I have not run the audit prompt or tested the read-only file through Meta's new connector. The guide shows what to check first." },
            { q: "How much do I need for ads?", a: "An amount you can lose and still be fine. Meta bills you for it, not me. My first month for Trikaal was about Rs 158 a day." },
            { q: "How do refunds work?", a: `Ask within 24 hours of paying and I refund the ${priceOf(p.id)} in full. Your access ends when you are refunded.` },
          ]}
        />
      </section>

      <OtherProducts not={p.id} />
      <StickyBuy product={p.id} name={p.name} after="first-buy" />
    </>
  );
};

export default ClaudeCampaigns;

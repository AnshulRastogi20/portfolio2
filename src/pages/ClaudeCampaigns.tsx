import { CATALOG } from "@/lib/catalog";
import { usePage } from "@/lib/usePage";
import { ByCurrency, useProductView } from "@/tracking";
import { Answer } from "@/components/Answer";
import { PriceTag, StickyBuy } from "@/components/Buy";
import { Faq } from "@/components/Faq";
import { BookPages, ClaudePrompt, FirstBuy, GetIt, NotFor, OtherProducts, PageTop, type BookPage } from "@/components/PageParts";
import { Rise } from "@/components/motion";

/**
 * /ads-with-claude: the kit "What Is Wrong With My Ads?" (owner, 28 Dec 2026). The address stays from the $25 guide it replaced. Everything said
 * here is in the kit: 00-START-HERE, CONTENTS.md and the guide's pages 2, 4, 5, 12, 14, 25, 41, 42, 75 and 98. Sales are from Trikaal's own orders,
 * ad links only, refunds taken out, and never Meta's count; money back is sales, never profit. "Is every part tested?" must match page 98.
 * The picture names avoid the word "ads", because ad blockers hide such files.
 */
const PAGES: BookPage[] = [
  { src: "/media/kit-page-money.webp", alt: "Page 42, a made-up example: you sell at Rs 1,000 and keep Rs 550, so an ad can cost at most Rs 550 a sale", title: "What one sale can cost", text: "The number everything else hangs on. The sheet works out yours." },
  { src: "/media/kit-page-went.webp", alt: "Page 25: by 27 August, 94 of every 100 rupees left Facebook and Instagram", title: "Where my money went", text: "I had left one box ticked. On 27 August, 94 of every 100 rupees went to other apps and games." },
  { src: "/media/kit-page-stop.webp", alt: "Page 41: when to stop, when to wait and when to go up 15%", title: "When to stop", text: "You write the amount down before you spend. Later you will want to argue." },
  { src: "/media/kit-page-found.webp", alt: "Page 16: what my audit prompt found on my own ad account", title: "What Claude found", text: "I ran the audit prompt on my own account. It read everything and changed nothing." },
];

const ORDER: [string, string][] = [
  ["What one sale leaves you", "Your price, minus tax, making it, sending it and the payment fee. The sheet does the sum."],
  ["Your numbers", "The last 7 full days and the month before, from your own orders and from Ads Manager. Leave out what you don't know."],
  ["The check", "Give the rules and your numbers to Claude, or do it by hand. You don't connect your ad account."],
  ["One repair", "Open the one sheet that fits. Everything else stays as it is."],
  ["Your stop amount", "What you can lose from today and still be fine. You write it down before you change anything."],
  ["Seven full days", "Then you fill in the sheet again. \"Too early to say\" and \"nothing to fix\" are real answers too."],
];

const CLAUDE = ["Does the sums from your sheet", "Compares this week with the month before", "Names the first thing to look at", "Drafts a new version of an ad"];
const YOU = ["Fill in the sheet", "Check its sums against the green boxes", "Set the money", "Look at every ad", "Say yes, or no"];

const FILES: [string, string][] = [
  ["The money sheet", "What one sale leaves you, and what last week's ads left you. Type in the blue boxes, read the green ones."],
  ["The check", "Rules and a prompt for a normal Claude chat. It says what lost the money, how sure that is, and what to do first."],
  ["Six repair sheets", "One for each place a sale can break: being seen, tapping, arriving, starting to pay, paying, and money per sale."],
  ["Stop and change log", "Your stop amount, signed by you, and a list of what you changed and when."],
  ["The rule book", "Eight rules for a bad day, with an example for each. Print it and keep it on your desk."],
  ["The full guide", "98 pages with my real screens, from the first account to the weekly look, and what my mistakes cost."],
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
        title="What is wrong with my ads?"
        behind="What do I fix first?"
        lead={<p>You pay for Facebook and Instagram ads. People buy. And you still can't say if the ads earn you money. This kit takes your own numbers and gives you a clear answer: the one thing to change next, or a day to look again.</p>}
        aside={
          <div className="relative mx-auto h-[24rem] w-full max-w-[440px] md:h-[33rem]">
            <img src="/media/kit-page-repair.webp" alt="Repair sheet 3 of 6: people tap the ad, but never arrive on the page" width={700} height={950} className="absolute right-0 top-10 w-[56%] rotate-[7deg] rounded-lg shadow-[0_30px_60px_-20px_rgb(80_50_0/0.5)]" />
            <img src={p.image.src} alt={p.image.alt} width={700} height={950} fetchPriority="high" className="settle absolute left-0 top-2 w-[62%] -rotate-[5deg] rounded-lg shadow-[0_30px_60px_-18px_rgb(80_50_0/0.6)]" />
          </div>
        }
      >
        <FirstBuy id={p.id} />
      </PageTop>

      <Answer path={p.path} />

      <section className="wrap band">
        <p className="lit max-w-[24ch] font-display text-[clamp(2rem,1.2rem+3.4vw,4.2rem)] font-semibold leading-[1.06]">My first ads cost Rs&nbsp;1,501. Nobody bought.</p>
        <div className="mt-10 grid gap-8 text-lg leading-relaxed text-muted-foreground md:mt-14 md:grid-cols-2 md:gap-16">
          <p>
            That was my video course, 18 to 31 August 2026: 2,161 clicks, 37 taps on a buy button, no sale. I had asked Meta for visits, and I got visits. In September I ran ads for Trikaal, my astrology product, with a free part first. Rs 4,740 of ads, 27 sales.
          </p>
          <p>
            By 24 December, Trikaal's ads had cost Rs 59,212 and brought back Rs 64,795 in 174 sales. That is sales, not profit: making the readings, fees and tax come out of it too. October lost money. The money sheet in this kit starts where that count stops: with what the ads really leave.
          </p>
        </div>
        <p className="t-small mt-8 max-w-[70ch]">Ad costs are Meta's. Sales are from my own orders since 1 September, only the ones that came through an ad link, with refunds taken out. They are not Meta's count.</p>
      </section>

      <BookPages title="Four real pages from the guide." text="My own ads and my own account, but for the first one, which is a made-up example." pages={PAGES} />

      <section id="order" className="wrap band grid gap-10 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14">
        <div>
          <div className="md:sticky md:top-32">
            <h2 className="t-title">Your first hour, then a week.</h2>
            <p className="t-lead mt-5">Have your order list open before you start. The first four steps and your stop amount take about an hour.</p>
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
            <h2 className="t-title max-w-[18ch]">It does the sums. The money waits for your yes.</h2>
            <div className="mt-12 grid gap-12 md:mt-16 md:grid-cols-2 md:gap-16">
              {([["Claude", CLAUDE], ["You", YOU]] as const).map(([who, does]) => (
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
        <h2 className="t-title max-w-[18ch]">What is in the kit.</h2>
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
        <p className="t-lead mt-8">Also in the folder: a page check, a sheet for remaking an ad that is getting tired, four made-up shops to practise on with the answers, a checklist for a new ad account, and a table that says where every number in the guide was read.</p>
      </section>

      <section className="wrap grid gap-8 pb-24 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14 md:pb-36">
        <h2 className="t-title">Look here before you pay</h2>
        <div className="space-y-6 text-lg leading-relaxed">
          <p>
            <b className="font-semibold">It fits if</b> you spend <ByCurrency usd="$15" inr={<span className="daily-spend">about Rs 1,400</span>} className="daily-spend-slot" /> a day or more on Facebook and Instagram ads, strangers already buy from you and pay online, and you keep a list of your own orders.
          </p>
          <p>
            <b className="font-semibold">Not yet, if</b> nobody has bought from you. Sell five by hand first: ads do not fix an offer. And not if you sell only by phone or quote, because the check needs orders paid online.
          </p>
        </div>
      </section>

      <NotFor from="Being honest, I put these sheets, rules and prompts together from my own ads, Meta's help pages and what I learned from others." />

      <GetIt id={p.id} title="The whole kit" text="One zip folder. Open 00-START-HERE.pdf first, with your order list next to you.">
        <ClaudePrompt does="It reads your ad account and tells you what to look at first. You don't need it for the check." className="mt-6" />
      </GetIt>

      <section className="wrap grid gap-8 pb-24 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14 md:pb-36">
        <h2 className="t-title">Before you pay</h2>
        <Faq
          items={[
            { q: "Will my ads make money?", a: "I can't tell you that. My ads worked for my readings and not for my course. The kit shows what your ads leave you and where to look first. The fixing is still your work." },
            { q: "Which ads is this about?", a: "Meta ads: Facebook and Instagram. Google Ads and other platforms are not in it." },
            { q: "Do I need Claude?", a: "No. The sheet does the sums, and you can do the check by hand with the repair sheets. With Claude, a normal chat is enough. Only letting it read your ad account or build a campaign needs Claude Code, which comes with Claude Pro at $20 a month, paid to Anthropic. I read that price on 25 December 2026." },
            { q: "Can Claude get it wrong?", a: "Yes. It can get a sum wrong or blame the wrong step. The green boxes in your sheet do the same sums. If the two differ, trust the sheet, and look at the step yourself before you change it." },
            { q: "Is every part tested?", a: "No. I ran the audit prompt on my own ad account on 27 December 2026. The part where Claude builds a campaign, switched off, has only run on a stand-in for Meta. The sheet was tested in LibreOffice, not in Excel or Google Sheets, and I walked the steps on Windows, not on a Mac. Nobody outside has tried the kit yet. The last page of the guide lists the screens I have not seen." },
            { q: "Can I connect Claude to my ad account today?", a: "Maybe not yet. Meta says some ad accounts are held back for now. Then you type your numbers in by hand, and the check works the same." },
            { q: "How do refunds work?", a: <>Ask within 24 hours of paying and I refund the <PriceTag id={p.id} /> in full. Your access ends when you are refunded.</> },
          ]}
        />
      </section>

      <OtherProducts not={p.id} />
      <StickyBuy product={p.id} name={p.name} after="first-buy" />
    </>
  );
};

export default ClaudeCampaigns;

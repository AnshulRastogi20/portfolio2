import { Link } from "react-router-dom";
import { CATALOG, LIVE_CALL, SIGHT_URL } from "@/lib/catalog";
import { usePage } from "@/lib/usePage";
import { useProductView } from "@/tracking";
import { BuyButton, BuyPoint, priceOf, StickyBuy } from "@/components/Buy";
import { Faq } from "@/components/Faq";

/**
 * /one-chat. Every time and message is from the records of Tuesday 22 December 2026; the sources are in the product's test record
 * (Sight job 8684d4c5, out/test-record-and-sources.pdf). FILM_READY stays false until the film is shot and in the download: while it is
 * false the page says so and nothing can be bought.
 */
export const FILM_READY = false;

const DAY = [
  { time: "00:31", logo: "/media/logo-trikaal.svg", where: "Trikaal, my astrology app", said: "have we changed the add in trikaal campaign? the sales have again stopped", did: <>It read the ad account and the orders. Nobody had touched the ad, so it blamed a budget change. I asked why that was a problem, and <b>it took that back</b>.</> },
  { time: "10:27", logo: "/media/logo-trikaal.svg", where: "Trikaal", tap: "I tapped Approve", did: <>Overnight it had made one new version of the ad that sells. I said yes to that one. <b>By 11:00 the new versions were switched on</b>, after a second yes.</> },
  { time: "14:00", logo: "/media/logo-socioverse.png", where: "Socioverse, my social media tool", said: "SEE AD FIX THIS ERROR", did: <>I pasted a screenshot. It found the cause, fixed the code and had it checked. <b>Live at 15:21.</b></> },
  { time: "21:52", logo: "/media/logo-unr.png", where: "Up N Running, my agency", said: "approve follow-ups", did: <>The emails were already written and waiting. <b>They started going out two minutes later.</b></> },
  { time: "22:41", logo: "/media/logo-socioverse.png", where: "Socioverse", said: "correct the positioning of Socioverse everywhere", did: <>One sentence at night. <b>By the next morning</b> the website and the checkout said the new line.</> },
];

const FOLDER = [
  ["My rules, already written", "What it does alone, and what waits for your yes."],
  ["Your company, remembered", "What you sell, your prices, how you sound."],
  ["The jobs", "Replies, call notes, posts, finding out why, changing a line everywhere, the weekly review."],
  ["Copy my day", "What I typed, next to what you type."],
];

const OneChat = () => {
  const p = CATALOG["one-chat"];
  usePage(p.path, `${p.name}, ${priceOf(p.id)} | Sight of Anshul`, "I run my companies from one chat. Watch it for a day, then copy the setup to your own computer. $19, refunds within 24 hours of paying.");
  useProductView(p.id);

  return (
    <>
      <div className="cinema">
        <section className="wrap grid items-center gap-8 pb-16 pt-8 md:grid-cols-[minmax(0,7fr)_minmax(0,6fr)] md:gap-12 md:pb-24 md:pt-16">
          <div>
            <h1 className="t-hero">
              I run my companies from one chat. <span className="text-brand">Watch it for a day, then copy it.</span>
            </h1>
            <p className="t-lead mt-5">The film of one real day, and the setup folder for your own computer.</p>
            <div id="first-buy" className="mt-7 flex flex-wrap items-center gap-5">
              <span className="font-display text-5xl font-semibold tabular-nums">{priceOf(p.id)}</span>
              <BuyButton product={p.id} />
            </div>
          </div>
          <figure>
            <img
              src="/media/one-chat-still.webp"
              srcSet="/media/one-chat-still-760.webp 760w, /media/one-chat-still.webp 1600w"
              sizes="(min-width: 768px) 50vw, 100vw"
              alt="Anshul at his desk, explaining with his hands"
              width={1600}
              height={900}
              fetchPriority="high"
              className="aspect-[4/3] w-full rounded-2xl object-cover"
            />
            {!FILM_READY && <figcaption className="t-small mt-3">The film is not finished yet. It goes on sale when it is.</figcaption>}
          </figure>
        </section>

        <section className="wrap pb-24 md:pb-32">
          <h2 className="t-title">One Tuesday, as it happened.</h2>
          <p className="t-lead mt-4">22 December 2026. My real messages, typos included. One chat app, with a thread for each subject.</p>
          <ol className="mt-14 space-y-14 md:mt-20 md:space-y-20">
            {DAY.map((d) => (
              <li key={d.time} className="grid gap-4 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-10">
                <time className="font-display text-5xl font-semibold leading-none tabular-nums md:text-6xl">{d.time}</time>
                <div className="max-w-[40rem]">
                  <p className="flex items-center gap-2.5 text-muted-foreground">
                    <img src={d.logo} alt="" width={24} height={24} loading="lazy" className="h-6 w-6 rounded object-contain" />
                    {d.where}
                  </p>
                  {d.said ? (
                    <p className="mt-4 w-fit rounded-2xl rounded-bl-sm bg-primary px-5 py-3.5 text-xl font-medium leading-snug text-primary-foreground">{d.said}</p>
                  ) : (
                    <p className="mt-4 w-fit rounded-full px-5 py-3 text-xl font-medium leading-snug text-brand shadow-[inset_0_0_0_1.5px_currentColor]">{d.tap}</p>
                  )}
                  <p className="mt-4 text-lg leading-relaxed text-muted-foreground [&_b]:font-semibold [&_b]:text-foreground">{d.did}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="wrap band">
        <h2 className="t-title">What you get for {priceOf(p.id)}</h2>
        <div className="mt-12 grid gap-14 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-16">
          <div className="space-y-12">
            <div>
              <h3 className="t-name">The film of the day</h3>
              <p className="mt-3 max-w-[54ch] leading-relaxed text-muted-foreground">
                The messages above on my real screens. What I typed, what came back, and where it got things wrong.
              </p>
            </div>
            <div>
              <h3 className="t-name">The setup, ready to open</h3>
              <p className="mt-3 max-w-[54ch] leading-relaxed text-muted-foreground">
                A folder for the Claude app. Open it, type your website address, and it starts with your company, not a blank chat.
              </p>
              <dl className="mt-7 grid gap-x-8 gap-y-6 rounded-2xl bg-paper p-6 sm:grid-cols-2 sm:p-8">
                {FOLDER.map(([t, d]) => (
                  <div key={t}>
                    <dt className="font-semibold">{t}</dt>
                    <dd className="mt-1 leading-relaxed text-muted-foreground">{d}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <figure>
            <div className="shot max-h-[560px]">
              <img src="/media/one-chat-weekly.webp" alt="A weekly review page that opens with an overdue promise" width={880} height={1180} loading="lazy" decoding="async" className="object-top" />
            </div>
            <figcaption className="t-small mt-3">
              Ask how the week went and you get this. Real output from my test on 24 December 2026. The customers and dates in it are made up.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="bg-paper">
        <div className="wrap band">
          <h2 className="t-title">Do it yourself, or do it with me.</h2>
          <div className="mt-12 grid gap-5 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div id="get" className="rounded-2xl bg-background p-7 sm:p-10">
              <p className="font-display text-6xl font-semibold tabular-nums">{priceOf(p.id)}</p>
              <h3 className="t-name mt-5">The film and the setup</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">Watch the day, open the folder, type your website address.</p>
              <div className="mt-7">
                <BuyPoint product={p.id} />
              </div>
              <p className="mt-6 border-t border-border pt-5 leading-relaxed">
                <b className="font-semibold">Refunds within 24 hours of paying.</b>{" "}
                <span className="text-muted-foreground">I refund the {priceOf(p.id)} in full, and your access ends when you are refunded.</span>
              </p>
            </div>
            <div className="flex flex-col p-7 sm:p-10 md:pr-0">
              <p className="font-display text-6xl font-semibold tabular-nums">{priceOf("live-call")}</p>
              <h3 className="t-name mt-5">Live setup call, just you and me</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">
                {LIVE_CALL.line} The {priceOf(p.id)} product is included.
              </p>
              <p className="mt-4 font-medium leading-relaxed">{LIVE_CALL.done}</p>
              <Link to={LIVE_CALL.path} className="btn btn-line mt-8 self-start">
                See the call
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap band grid gap-8 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14">
        <h2 className="t-title">Before you pay</h2>
        <Faq
          items={[
            { q: "Do I need a paid Claude plan?", a: "Yes. Pro is $20 a month, paid to Anthropic, not to me. The free plan cannot open the folder." },
            { q: "Does it work on a phone?", a: "No. You need a Mac or Windows computer. You write no code." },
            { q: "Will mine do everything yours does?", a: "No, yours starts smaller. Mine is connected to my ads, code and email. Yours is connected to nothing: you paste things in, it does the work, and you send it." },
            { q: "How long does the setup take?", a: "About ten minutes. In both timed runs on my own site, the first finished page took about four of them." },
            { q: "How do refunds work?", a: `Ask within 24 hours of paying and I refund the ${priceOf(p.id)} in full. Your access ends when you are refunded.` },
          ]}
        />
      </section>

      <section className="cinema">
        <div className="wrap band grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="t-title">Want the one I use?</h2>
            <p className="t-lead mt-4">
              That is SIGHT. I install it for your company on your own server, connect the one or two tools the jobs need, and you say yes from your phone. So far it runs my own companies.
            </p>
            <a href={SIGHT_URL} className="btn btn-line mt-8">
              See SIGHT
            </a>
          </div>
          <figure>
            <img src="/media/sight-job.webp" alt="A finished job: email this week's Sight summary to my inbox" width={848} height={308} loading="lazy" decoding="async" className="w-full rounded-2xl" />
            <figcaption className="t-small mt-3">One finished job, from my own SIGHT on 21 November 2026.</figcaption>
          </figure>
        </div>
      </section>

      <StickyBuy product={p.id} name={p.name} after="first-buy" />
    </>
  );
};

export default OneChat;

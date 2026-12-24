import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { CATALOG, LIVE_CALL, SIGHT_URL } from "@/lib/catalog";
import { usePage } from "@/lib/usePage";
import { useProductView } from "@/tracking";
import { BuyButton, BuyPoint, priceOf, StickyBuy } from "@/components/Buy";
import { Faq } from "@/components/Faq";
import { BtnArrow, Rise, useWait, Words } from "@/components/motion";
import { Price, SetupOrSight } from "@/components/PageParts";

/**
 * /one-chat. Every time and message is from the records of Tuesday 22 December 2026; the sources are in the product's test record
 * (Sight job 8684d4c5, out/test-record-and-sources.pdf). FILM_READY stays false until the film is shot and in the download: while it is
 * false the page says so and nothing can be bought.
 */
export const FILM_READY = false;

const DAY = [
  { tone: "on-night", time: "00:31", logo: "/media/logo-trikaal.svg", where: "Trikaal, my astrology app", said: "have we changed the add in trikaal campaign? the sales have again stopped", did: <>It read the ad account and the orders. Nobody had touched the ad, so it blamed a budget change. I asked why that was a problem, and <b>it took that back</b>.</> },
  { tone: "on-morning", time: "10:27", logo: "/media/logo-trikaal.svg", where: "Trikaal", tap: "I tapped Approve", did: <>Overnight it had made one new version of the ad that sells. I said yes to that one. <b>By 11:00 the new versions were switched on</b>, after a second yes.</> },
  { tone: "on-noon", time: "14:00", logo: "/media/logo-socioverse.png", where: "Socioverse, my social media tool", said: "SEE AD FIX THIS ERROR", did: <>I pasted a screenshot. It found the cause, fixed the code and had it checked. <b>Live at 15:21.</b></> },
  { tone: "on-plum", time: "21:52", logo: "/media/logo-unr.png", where: "Up N Running, my agency", said: "approve follow-ups", did: <>The emails were already written and waiting. <b>They started going out two minutes later.</b></> },
  { tone: "on-night", time: "22:41", logo: "/media/logo-socioverse.png", where: "Socioverse", said: "correct the positioning of Socioverse everywhere", did: <>One sentence at night. <b>By the next morning</b> the website and the checkout said the new line.</> },
];

const FOLDER = [
  ["My rules, already written", "What it does alone, and what waits for your yes."],
  ["Your company, remembered", "What you sell, your prices, how you sound."],
  ["The jobs", "Replies, call notes, posts, finding out why, changing a line everywhere, the weekly review."],
  ["Copy my day", "What I typed, next to what you type."],
];

const Said = ({ text }: { text: string }) => {
  const [ref, wait] = useWait<HTMLParagraphElement>();
  return (
    <p ref={ref} className={`typed ${wait ? "wait" : ""} mt-5 w-fit rounded-[1.6rem] rounded-bl-md bg-[hsl(39_90%_61%)] px-6 py-4 text-xl font-medium leading-snug text-[hsl(220_12%_10%)] shadow-[0_18px_40px_-22px_rgb(0_0_0/0.6)] md:px-8 md:py-6 md:text-[1.75rem]`}>
      <Words text={text} />
    </p>
  );
};

/** The light in the section follows the hour of the message in the middle of the screen. */
const Day = () => {
  const [now, setNow] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (!list.current) return;
    const items = [...list.current.children];
    // Fires as a message crosses the middle. The hour is then read from where they all are, so a jump down the page cannot miss one.
    const io = new IntersectionObserver(() => {
      const passed = items.filter((el) => el.getBoundingClientRect().top < window.innerHeight / 2).length;
      setNow(Math.max(0, passed - 1));
    }, { rootMargin: "99999px 0px -50% 0px" });
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <section className={`day ${DAY[now].tone}`}>
      <div className="wrap pb-24 pt-24 md:pb-40 md:pt-36">
        <h2 className="t-title max-w-[14ch]">One Tuesday, as it happened.</h2>
        <p className="soft t-lead mt-5">22 December 2026. My real messages, typos included. One chat app, with a thread for each subject. The system answering me is SIGHT, the full one I run my companies on. What you copy is a small starter version of how I work.</p>
        <div className="mt-16 md:mt-10 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12">
          <div aria-hidden="true" className="hidden md:block">
            <p className="sticky top-[38vh] font-display text-[clamp(5rem,10.5vw,9.5rem)] font-semibold leading-none tracking-[-0.04em] tabular-nums">
              <span key={now} className="tick block">
                {DAY[now].time}
              </span>
            </p>
          </div>
          <ol ref={list}>
            {DAY.map((d) => (
              <li key={d.time} className="flex flex-col justify-center py-12 md:min-h-[66vh] md:py-16">
                <time className="mb-4 font-display text-6xl font-semibold leading-none tabular-nums md:sr-only">{d.time}</time>
                <p className="soft flex items-center gap-3 text-muted-foreground md:text-lg">
                  <img src={d.logo} alt="" width={28} height={28} loading="lazy" className="h-7 w-7 rounded-md object-contain" />
                  {d.where}
                </p>
                {d.said ? (
                  <Said text={d.said} />
                ) : (
                  <p className="mt-5 w-fit rounded-full px-6 py-4 text-xl font-medium leading-snug shadow-[inset_0_0_0_2px_currentColor] md:px-8 md:py-5 md:text-[1.75rem]">{d.tap}</p>
                )}
                <p className="soft mt-6 max-w-[44ch] text-lg leading-relaxed text-muted-foreground md:text-xl md:leading-relaxed [&_b]:font-semibold [&_b]:text-foreground">{d.did}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

const OneChat = () => {
  const p = CATALOG["one-chat"];
  usePage(p.path);
  useProductView(p.id);

  return (
    <>
      <section className="p-2 sm:p-3">
        <div className="panel on-night relative isolate flex min-h-[calc(100svh-1rem)] flex-col justify-end md:min-h-[min(calc(100svh-1.5rem),54rem)] md:justify-center">
          <picture className="eye-open absolute inset-x-0 top-0 -z-10 block h-[52%] overflow-hidden md:left-auto md:h-full md:w-[78%]" style={{ "--ex": "56%" } as CSSProperties}>
            <source media="(min-width: 768px)" srcSet="/media/one-chat-hero.webp" />
            <img src="/media/one-chat-hero-phone.webp" alt="Anshul at his desk, explaining with his hands" width={960} height={964} fetchPriority="high" className="settle h-full w-full object-cover object-[50%_10%] md:object-[0%_30%]" />
          </picture>
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#141210_50%,rgb(20_18_16/0.5)_60%,transparent_74%)] md:bg-[linear-gradient(to_right,#141210_18%,rgb(20_18_16/0.86)_36%,rgb(20_18_16/0.2)_56%,transparent_70%)]" />
          <div className="mx-auto w-full max-w-[1320px] px-5 pb-7 sm:px-10 md:py-28 lg:px-16">
            <h1 className="t-hero max-w-[15ch] !text-[clamp(2.45rem,1.75rem+2.7vw,4.25rem)]">
              <span className="relative z-10 block">I run my companies from one chat.</span>
              <span className="behind-line block text-brand">Watch it for a day, then copy it.</span>
            </h1>
            <p className="mt-4 max-w-[38ch] text-lg leading-relaxed text-muted-foreground md:mt-7 md:text-xl md:leading-relaxed">The film of one real day, and a small starter setup for your own Claude app. It works when you open it and ask.</p>
            <div id="first-buy" className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 md:mt-9">
              <Price id={p.id} />
              <BuyButton product={p.id} arrow />
            </div>
            {!FILM_READY && <p className="mt-4 text-sm text-muted-foreground">The film is not finished yet. It goes on sale when it is.</p>}
          </div>
        </div>
      </section>

      <Day />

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
              <h3 className="t-name">The starter setup, ready to open</h3>
              <p className="mt-3 max-w-[54ch] leading-relaxed text-muted-foreground">
                A folder for the Claude app on your computer. Open it, type your website address, and it starts with your company, not a blank chat. It is connected to nothing: you paste things in, and you send what goes out.
              </p>
              <dl className="mt-7 grid gap-x-8 gap-y-7 rounded-[1.75rem] bg-[#CFE6E2] p-7 sm:grid-cols-2 sm:p-9">
                {FOLDER.map(([t, d]) => (
                  <div key={t}>
                    <dt className="font-semibold">{t}</dt>
                    <dd className="mt-1 leading-relaxed text-foreground/80">{d}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <figure>
            <Rise>
              <div className="panel bg-[#FBE7B8] px-6 pt-8 sm:px-10 sm:pt-12">
                <div className="h-[24rem] overflow-hidden rounded-t-2xl shadow-[0_-10px_50px_-20px_rgb(80_50_0/0.45)] sm:h-[30rem]">
                  <img src="/media/one-chat-weekly.webp" alt="A weekly review page that opens with an overdue promise" width={880} height={1180} loading="lazy" decoding="async" className="w-full" />
                </div>
              </div>
            </Rise>
            <figcaption className="t-small mt-3">
              Ask how the week went and you get this. Real output from my test on 24 December 2026. The customers and dates in it are made up.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="bg-paper">
        <div className="wrap band">
          <h2 className="t-title">Do it yourself, or do it with me.</h2>
          <div className="mt-12 grid gap-4 md:mt-16 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div id="get" className="panel on-amber p-7 sm:p-12">
              <p className="font-display text-7xl font-semibold tabular-nums md:text-8xl">{priceOf(p.id)}</p>
              <h3 className="t-name mt-5">The film and the starter setup</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">Watch the day, open the folder, type your website address.</p>
              <div className="mt-7">
                <BuyPoint product={p.id} />
              </div>
              <p className="mt-6 border-t border-border pt-5 leading-relaxed">
                <b className="font-semibold">Refunds within 24 hours of paying.</b>{" "}
                <span className="text-muted-foreground">I refund the {priceOf(p.id)} in full, and your access ends when you are refunded.</span>
              </p>
            </div>
            <div className="panel on-plum flex flex-col p-7 sm:p-12">
              <p className="font-display text-6xl font-semibold tabular-nums">{priceOf("live-call")}</p>
              <h3 className="t-name mt-5">Live setup call, just you and me</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">
                {LIVE_CALL.line} The {priceOf(p.id)} product is included, film and all.
              </p>
              <p className="mt-4 font-medium leading-relaxed">{LIVE_CALL.done}</p>
              <p className="mb-8 mt-4 border-t border-border pt-4 leading-relaxed text-muted-foreground">{LIVE_CALL.refund}</p>
              <Link to={LIVE_CALL.path} className="btn btn-line mt-8 self-start md:mt-auto">
                See the call <BtnArrow />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SetupOrSight />

      <section className="wrap grid gap-8 pb-24 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14 md:pb-36">
        <h2 className="t-title">Before you pay</h2>
        <Faq
          items={[
            { q: "Do I need a paid Claude plan?", a: "Yes. Pro is $20 a month, paid to Anthropic, not to me. The free plan cannot open the folder." },
            { q: "Does it work on a phone?", a: "No. You need a Mac or Windows computer. You write no code." },
            { q: "Is this SIGHT?", a: "No. SIGHT is the full system you see in the film, and it is connected to my ads, code and email. This is a small starter version of how I work. It is connected to nothing: you paste things in, it does the work, and you send it." },
            { q: "How long does the setup take?", a: "About ten minutes. In both timed runs on my own site, the first finished page took about four of them." },
            { q: "How do refunds work?", a: `For the ${priceOf(p.id)} product, ask within 24 hours of paying and I refund it in full. Your access ends when you are refunded. The live call has its own rule: ${LIVE_CALL.refund}` },
          ]}
        />
      </section>

      <section className="px-2 pb-2 sm:px-3 sm:pb-3">
        <div className="panel on-teal">
        <div className="wrap band grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="t-title">Want the full one, like mine?</h2>
            <p className="t-lead mt-4">
              That is SIGHT. I install it for your company on your own server, connect the one or two tools the jobs need, and you say yes from your phone. So far it runs my own companies.
            </p>
            <a href={SIGHT_URL} className="btn btn-line mt-8">
              See SIGHT <BtnArrow />
            </a>
          </div>
          <figure>
            <img src="/media/sight-job.webp" alt="A finished job: email this week's Sight summary to my inbox" width={848} height={308} loading="lazy" decoding="async" className="w-full rounded-2xl" />
            <figcaption className="t-small mt-3">One finished job, from my own SIGHT on 21 November 2026.</figcaption>
          </figure>
        </div>
        </div>
      </section>

      <StickyBuy product={p.id} name={p.name} after="first-buy" />
    </>
  );
};

export default OneChat;

import { Link } from "react-router-dom";
import { LIVE_CALL, ONE_CHAT } from "@/lib/catalog";
import { usePage } from "@/lib/usePage";
import { CALL_CREDIT, CALL_CREDIT_INR, CALL_CREDIT_REFUNDED, CALL_REFUND, CALL_WORKING } from "@/lib/saleTerms";
import { ByCurrency, useProductView } from "@/tracking";
import { Answer } from "@/components/Answer";
import { BuyPoint, StickyBuy } from "@/components/Buy";
import { Faq } from "@/components/Faq";
import { FirstBuy, PageTop, Price, SetupOrSight } from "@/components/PageParts";
import { Rise } from "@/components/motion";

/** From the call's run sheet (Sight job 0351571f). Its minute marks are planned, not measured, so the page gives none. */
const HOUR: [string, string][] = [
  ["You open it", "You put the starter setup on your computer and open it in the Claude app. You click, I guide."],
  ["It learns your company", "You type your website address. It reads what you sell and asks you three questions."],
  ["You give it a real message", "One you owe somebody a reply to. It writes the reply, and you say what is wrong with it."],
  ["We check that it remembers", "New chat, another message. Your correction has to hold."],
];

const READY = [
  "A Mac or Windows computer you can add apps to",
  "A paid Claude plan, already active. Pro is $20 a month, paid to Anthropic, not to me",
  "Your website address, or five sentences about what you sell",
  "Two real messages you owe replies to, with private details removed",
];

const LiveCall = () => {
  const id = LIVE_CALL.id;
  usePage(LIVE_CALL.path);
  useProductView(id);
  return (
    <>
      <PageTop
        tone="on-morning"
        title="One hour."
        behind="Just you and me."
        lead={<p><b className="font-semibold text-foreground">The First Job Call.</b> You share your screen, and we get one job working in your own Claude app: a small starter setup with your company in it. After the call it works whenever you open it and ask.</p>}
        aside={
          <Rise>
            <div className="tray">
              <div className="shot aspect-[4/3]">
                <img src="/media/anshul-still.webp" alt="Anshul at his desk, making a point with one hand" width={1600} height={900} fetchPriority="high" />
              </div>
            </div>
          </Rise>
        }
      >
        <FirstBuy id={id} />
      </PageTop>

      <Answer path={LIVE_CALL.path} />

      <section className="wrap band">
        <h2 className="t-title max-w-[18ch]">We hang up when both of these are true.</h2>
        <ol className="mt-10 grid gap-4 md:mt-14 md:grid-cols-2">
          {CALL_WORKING.map((line, i) => (
            <li key={line} className={`panel p-8 sm:p-12 ${i ? "on-plum" : "on-teal"}`}>
              <p className="font-display text-[clamp(1.6rem,1.2rem+1.5vw,2.4rem)] font-semibold leading-[1.15]">{line}</p>
            </li>
          ))}
        </ol>
        <p className="t-lead mt-8">If we don't get there on the call, the follow-up call to finish it is free.</p>
      </section>

      <section id="hour" className="bg-paper">
        <div className="wrap band grid gap-10 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14">
          <h2 className="t-title">How the hour goes</h2>
          <ol>
            {HOUR.map(([t, d]) => (
              <li key={t} className="border-t border-border py-7 last:border-b">
                <h3 className="t-name">{t}</h3>
                <p className="mt-2 max-w-[56ch] text-lg leading-relaxed text-muted-foreground">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <SetupOrSight />

      <section className="wrap pb-24 md:pb-36">
        <div id="get" className="panel on-amber grid gap-10 p-7 sm:p-12 md:grid-cols-2 md:gap-14 lg:p-16">
          <div>
            <Price id={id} className="text-7xl md:text-8xl" />
            <h2 className="t-title mt-8">{LIVE_CALL.name}</h2>
            <p className="mt-4 max-w-[44ch] leading-relaxed text-muted-foreground md:text-lg">
              The hour, and the starter setup. One buyer at a time. The setup is the free <Link to={ONE_CHAT.path} className="underline underline-offset-4">One Chat folder</Link>.
            </p>
            <h3 className="mt-8 text-lg">Have these ready</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
              {READY.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
          <div className="self-end">
            <BuyPoint product={id} say="Book the call for" />
            <p className="mt-6 border-t border-border pt-5 leading-relaxed">
              {CALL_REFUND}{" "}
              <Link to="/refund-policy" className="underline underline-offset-4">
                Refund policy
              </Link>
            </p>
            <p className="mt-4 leading-relaxed">
              <ByCurrency usd={CALL_CREDIT} inr={CALL_CREDIT_INR} /> {CALL_CREDIT_REFUNDED}
            </p>
          </div>
        </div>
      </section>

      <section className="wrap grid gap-8 pb-24 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14 md:pb-36">
        <h2 className="t-title">Before you pay</h2>
        <Faq
          items={[
            { q: "Why not do it myself for free?", a: "You can, and it is the same setup. The call is for when you would rather have it working by the end of the hour than find an evening for it." },
            { q: "Will you connect my email or my ads?", a: "No. The starter setup is connected to nothing: you paste things in, it does the work, and you send what goes out." },
            { q: "Will you see my passwords?", a: "No. You do the typing and clicking. I never ask for a password, and I ask you to remove customer names before you paste anything." },
            { q: "How do I pick a time?", a: "After you pay you get a link with the open one-hour slots. I take a few calls a week." },
          ]}
        />
      </section>

      <StickyBuy product={id} name={LIVE_CALL.name} after="first-buy" />
    </>
  );
};

export default LiveCall;

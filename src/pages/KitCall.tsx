import { Link } from "react-router-dom";
import { ADS_CALL, CATALOG } from "@/lib/catalog";
import { usePage } from "@/lib/usePage";
import {
  ADS_CALL_DONE,
  ADS_CALL_REFUND,
  CALL_CREDIT,
  CALL_CREDIT_REFUNDED,
} from "@/lib/saleTerms";
import { useProductView } from "@/tracking";
import { Answer } from "@/components/Answer";
import { BuyPoint, priceOf, StickyBuy } from "@/components/Buy";
import { Faq } from "@/components/Faq";
import { FirstBuy, PageTop, Price } from "@/components/PageParts";
import { Rise } from "@/components/motion";

/**
 * /ads-call: the First Ads Call, for buyers of the ads kit (owner, 30 December 2026: "Yes, make it an ads call"). The hour is the kit's own first
 * hour (00-START-HERE, 02-Check-Rules, 06-Stop-and-Change-Log), done together. This file is not named after ads, because ad blockers hide such files.
 */
const KIT = CATALOG["ads-with-claude"];

const HOUR: [string, string][] = [
  [
    "What one sale leaves you",
    "You open the money sheet and type your price and your costs. It shows what you keep from one order.",
  ],
  [
    "Your numbers",
    "The last 7 full days, and the month before. Your orders come from your own list, the rest from Ads Manager. What you don't know stays empty.",
  ],
  [
    "The check",
    "You give the kit's rules and your numbers to a normal Claude chat. We compare its sums with the green boxes in your sheet. If they differ, we trust the sheet.",
  ],
  [
    "One repair sheet",
    "We open the one sheet the check names. You decide on the one thing to change, and everything else stays as it is.",
  ],
  [
    "Your stop amount",
    "You write down what you can lose from today and still be fine, before you change an ad.",
  ],
];

const READY = [
  "Your own order list, for the last 7 days and the month before",
  "Ads Manager open, on a computer you can share the screen of",
  "A Claude account. A normal chat is enough",
];

const KitCall = () => {
  const id = ADS_CALL.id;
  usePage(ADS_CALL.path);
  useProductView(id);
  const kitLink = (
    <Link to={KIT.path} className="underline underline-offset-4">
      {KIT.name}
    </Link>
  );
  return (
    <>
      <PageTop
        tone="on-amber"
        title="Your first ads check."
        behind="We do it together."
        lead={
          <p>
            <b className="font-semibold text-foreground">The First Ads Call.</b>{" "}
            One hour, just you and me, for buyers of the kit {kitLink} You share
            your screen and do all the clicking. We go from your numbers to the
            one thing to change next.
          </p>
        }
        aside={
          <Rise>
            <div className="tray">
              <div className="shot aspect-[4/3]">
                <img
                  src="/media/anshul-still.webp"
                  alt="Anshul at his desk, making a point with one hand"
                  width={1600}
                  height={900}
                  fetchPriority="high"
                />
              </div>
            </div>
          </Rise>
        }
      >
        <FirstBuy id={id} />
      </PageTop>

      <Answer path={ADS_CALL.path} />

      <section className="wrap band">
        <h2 className="t-title max-w-[18ch]">
          We hang up when one of these is true.
        </h2>
        <ul className="mt-10 grid gap-4 md:mt-14 md:grid-cols-2">
          {ADS_CALL_DONE.map((line, i) => (
            <li
              key={line}
              className={`panel p-8 sm:p-12 ${i ? "on-plum" : "on-teal"}`}
            >
              <p className="font-display text-[clamp(1.6rem,1.2rem+1.5vw,2.4rem)] font-semibold leading-[1.15]">
                {line}
              </p>
            </li>
          ))}
        </ul>
        <p className="t-lead mt-8">
          If we don't get there on the call, the follow-up call to finish it is
          free.
        </p>
      </section>

      <section id="hour" className="bg-paper">
        <div className="wrap band grid gap-10 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14">
          <h2 className="t-title">How the hour goes</h2>
          <ol>
            {HOUR.map(([t, d]) => (
              <li key={t} className="border-t border-border py-7 last:border-b">
                <h3 className="t-name">{t}</h3>
                <p className="mt-2 max-w-[56ch] text-lg leading-relaxed text-muted-foreground">
                  {d}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap band">
        <div
          id="get"
          className="panel on-amber grid gap-10 p-7 sm:p-12 md:grid-cols-2 md:gap-14 lg:p-16"
        >
          <div>
            <Price id={id} className="text-7xl md:text-8xl" />
            <h2 className="t-title mt-8">{ADS_CALL.name}</h2>
            <p className="mt-4 max-w-[44ch] leading-relaxed text-muted-foreground md:text-lg">
              The hour with me. One buyer at a time.
            </p>
            <p className="mt-4 max-w-[44ch] font-semibold leading-relaxed md:text-lg">
              You need the kit for this call, and it is not included: {kitLink}
            </p>
            <h3 className="mt-8 text-lg">Have these ready too</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
              {READY.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
          <div className="self-end">
            <BuyPoint product={id} say="Book the call for" />
            <p className="mt-6 border-t border-border pt-5 leading-relaxed">
              {ADS_CALL_REFUND}{" "}
              <Link
                to="/refund-policy"
                className="underline underline-offset-4"
              >
                Refund policy
              </Link>
            </p>
            <p className="mt-4 leading-relaxed">
              {CALL_CREDIT} {CALL_CREDIT_REFUNDED}
            </p>
          </div>
        </div>
      </section>

      <section className="wrap grid gap-8 pb-24 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14 md:pb-36">
        <h2 className="t-title">Before you pay</h2>
        <Faq
          items={[
            {
              q: "Will my ads make money after this?",
              a: "I can't promise that. You leave with a clear next step, not with a result. The fixing is still your work.",
            },
            {
              q: "Why not do it myself?",
              a: "You can. The kit has every step of this hour in it. The call is for when you would rather do the first one with somebody next to you.",
            },
            {
              q: "I don't have the kit. Can I still book?",
              a: `Get the kit first. We work from its sheets and rules, and the call doesn't include them. It costs ${priceOf(KIT.id)} on its own page.`,
            },
            {
              q: "What if nothing is wrong, or it is too early to tell?",
              a: "Then that is the answer. You change nothing, and you know the day to look again. If nobody has bought from you yet, don't book: sell five by hand first.",
            },
            {
              q: "Will you see my passwords, or go into my ad account?",
              a: "No. You share your screen and do the clicking. I never ask for a password or for access to your ad account. Hide customer names in your order list before you share it.",
            },
            {
              q: "How do I pick a time?",
              a: "After you pay you get a link with the open one-hour slots. I take a few calls a week.",
            },
          ]}
        />
      </section>

      <StickyBuy product={id} name={ADS_CALL.name} after="first-buy" />
    </>
  );
};

export default KitCall;

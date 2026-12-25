import { Link } from "react-router-dom";
import { PageTop } from "@/components/PageParts";
import { BtnArrow } from "@/components/motion";
import { COACHING } from "@/lib/data";
import { usePage } from "@/lib/usePage";

/** The AI Sight build session, sold and booked on sightofai.space. No seat count, no testimonials, no outcome claims. */
const Coaching = () => {
  usePage("/coaching");
  const offer = COACHING[0];
  return (
    <>
      <PageTop
        tone="on-plum"
        title="The lectures are free."
        behind="The hour isn't."
        lead={<p>Every lecture of the course is on YouTube for nothing. Start there. Most people will not need anything else. This is for when you already know the specific thing you want built and would rather build it with somebody than alone.</p>}
      >
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
          <p className="leading-none">
            <span className="font-display text-5xl font-semibold tabular-nums">{offer.price}</span>
            <span className="mt-2 block text-sm text-muted-foreground">60 minutes, one to one</span>
          </p>
          <a href={offer.url} className="btn btn-main">
            Book a session <BtnArrow />
          </a>
        </div>
      </PageTop>

      <section className="wrap band grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16">
        <h2 className="t-title">{offer.name}</h2>
        <div>
          <p className="text-lg leading-relaxed">{offer.desc}</p>
          <ul className="mt-8">
            {offer.includes.map((line) => (
              <li key={line} className="border-t border-border py-4 text-lg font-medium last:border-b">
                {line}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-muted-foreground">You book and pay on sightofai.space, and its terms apply.</p>
        </div>
      </section>

      <section className="px-2 pb-2 sm:px-3 sm:pb-3">
        <div className="panel bg-[#CFE6E2]">
          <div className="wrap band grid gap-12 md:grid-cols-2 md:gap-16">
            <div>
              <h2 className="t-title">Try the free thing first</h2>
              <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-foreground/80">14 lectures, no paywall anywhere in it. If the fundamentals are what you are after, they are all in there.</p>
              <Link to="/courses" className="btn btn-line mt-8">
                Open the free course <BtnArrow />
              </Link>
            </div>
            <div className="self-end">
              <h3 className="t-name">Not the same as the $99 call</h3>
              <p className="mt-3 max-w-[46ch] leading-relaxed text-foreground/80">
                This session builds one thing you chose. The First Job Call gets one job working in your own Claude, from my starter setup, with your company in it.
              </p>
              <Link to="/live-call" className="link mt-4 inline-block py-1 font-semibold">
                See the First Job Call
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Coaching;

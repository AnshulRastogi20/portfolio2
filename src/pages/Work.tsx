import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Faq } from "@/components/Faq";
import { PageTop } from "@/components/PageParts";
import { BtnArrow, Rise } from "@/components/motion";
import { SOCIOVERSE_FAQ, VENTURES } from "@/lib/data";
import { usePage } from "@/lib/usePage";

const TRAYS = ["bg-[#F1DCE7]", "bg-[#FBE7B8]", "bg-[#CFE6E2]", "bg-[#E4E7E1]", "bg-[#CFE6E2]", "bg-[#F1DCE7]"];
const SPANS = ["md:col-span-7", "md:col-span-5", "md:col-span-5", "md:col-span-7", "md:col-span-6", "md:col-span-6"];

const PROBLEMS = [
  ["Creative burnout", "Spending hours brainstorming but still posting the same type of content?"],
  ["Lead leakage", "Interested followers DM you, but you lose track and never follow up."],
  ["DM overwhelm", "Every comment is a potential customer, but who has time to reply to hundreds?"],
];

const MODULES: [string, string, string[]][] = [
  ["AI content studio", "Studies competitor reels, analyses their hooks, and writes ready-to-shoot scripts in your brand voice.", ["Competitor tracking", "Hook analysis", "Scripts in your voice", "An idea pipeline"]],
  ["DM automation", "Keyword triggers, follow gates and sequences that reply to comments and capture leads.", ["Comment and story triggers", "Follow gate with lead capture", "Multi-step sequences", "Schedule and publish reels"]],
  ["Analytics", "Shows what your account actually did: followers, engagement, and which automations fired.", ["Follower tracking", "Engagement analytics", "Automation activity", "Content performance"]],
  ["Lead bank", "Capture and follow up your Instagram audience with a built-in CRM, email capture and DM sequences.", ["Lead funnel tracking", "Email capture", "DM sequences", "Conversion analytics"]],
];

const STATE = [
  ["It is live", "Built solo, shipped, running today with real users on it."],
  ["Official Meta APIs", "DMs, comments and publishing go through the documented APIs, not around them."],
  ["Free to start", "There is a free plan. Ads for Facebook and Instagram open after Meta's app review."],
];

const STEPS = [
  ["Connect", "Link your Instagram and add competitors to track."],
  ["Analyse", "It reads top reels, extracts the hooks and finds the patterns."],
  ["Generate", "Get ideas and scripts matched to your brand voice."],
  ["Automate", "Set up DM automations that turn commenters into leads."],
];

const AUDIENCE = [
  ["Content creators", "Stop guessing what to post. See what works in your niche, write scripts in your voice, and answer comments in DMs."],
  ["Social media agencies", "Study competitors, write content, automate DMs and report results for client accounts from one place."],
  ["Small businesses and D2C brands", "Collect customer emails from DMs, follow up with sequences, and see what converted."],
  ["Coaches and course creators", "Comment triggers deliver your lead magnet, and sequences keep the conversation going."],
];

const Work = () => {
  usePage("/work");
  return (
    <>
      <PageTop tone="on-teal" title="What I run," behind="and what I've started." lead={<p>I design them, build them, sell them and answer for them. BunkToBrains is the one I share with co-founders.</p>} />

      <section className="wrap band">
        <ul className="grid gap-5 md:grid-cols-12 md:gap-6">
          {VENTURES.map((v, i) => (
            <li key={v.name} className={SPANS[i]}>
              <a href={v.url} className={`panel group flex h-full flex-col p-2.5 ${TRAYS[i]}`}>
                <div className="overflow-hidden rounded-[1.25rem] md:rounded-[1.7rem]">
                  <img src={v.shot} alt={`The ${v.name} home page`} width={1200} height={750} loading={i > 1 ? "lazy" : undefined} decoding="async" className="aspect-[16/10] w-full object-cover object-top transition-transform duration-1000 [transition-timing-function:var(--ease)] group-hover:scale-[1.04] md:h-[21rem]" />
                </div>
                <div className="flex flex-1 items-start gap-4 px-4 pb-5 pt-6 sm:px-6">
                  <div className="min-w-0 flex-1">
                    <h2 className="t-title !text-[clamp(1.6rem,1.3rem+1vw,2.2rem)]">{v.name}</h2>
                    <p className="mt-1 text-sm text-foreground/70">{v.tag}</p>
                    <p className="mt-3 max-w-[52ch] leading-relaxed text-foreground/80">{v.desc}</p>
                  </div>
                  <ArrowUpRight aria-hidden="true" className="mt-1 h-6 w-6 shrink-0 transition-transform duration-500 [transition-timing-function:var(--ease)] group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={1.5} />
                </div>
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-lg">
          <Link to="/skills" className="link py-1 font-semibold">
            Every project, by craft
          </Link>
          <Link to="/services" className="link py-1 font-semibold">
            The systems I built for clients
          </Link>
        </div>
      </section>

      <section id="socioverse" className="px-2 sm:px-3">
        <div className="panel on-plum">
          <div className="wrap band">
            <h2 className="t-title max-w-[20ch]">Socioverse, up close</h2>
            <p className="t-lead mt-5">
              One Meta funnel tool, from a reel, to a DM, to a sale. It reads what works, drafts your scripts, answers comments in DMs and keeps the leads in one place. I built it on my own, on Meta's official APIs.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <a href="https://www.socioverse.io" className="btn btn-main">
                Visit Socioverse <BtnArrow />
              </a>
              <a href="https://www.socioverse.io/pricing" className="link py-2 font-semibold">
                Plans and prices
              </a>
            </div>
            <div className="mt-16 grid gap-10 border-t border-border pt-10 md:grid-cols-3">
              {PROBLEMS.map(([t, d]) => (
                <div key={t}>
                  <h3 className="t-name">{t}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap band">
        <h2 className="t-title">What's inside Socioverse</h2>
        <div className="mt-10 grid gap-4 md:mt-14 md:grid-cols-2">
          {MODULES.map(([t, d, list], i) => (
            <Rise key={t} className={`panel p-7 sm:p-10 ${TRAYS[i]}`}>
              <h3 className="t-name">{t}</h3>
              <p className="mt-3 leading-relaxed text-foreground/80">{d}</p>
              <ul className="mt-5 grid list-disc gap-x-8 gap-y-1.5 pl-5 sm:grid-cols-2">
                {list.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </Rise>
          ))}
        </div>
        <h2 className="t-title mt-24">Where it actually is</h2>
        <p className="t-lead mt-5">I would rather tell you this than show you a wall of numbers I made up.</p>
        <dl className="mt-10 grid gap-8 md:grid-cols-3">
          {STATE.map(([t, d]) => (
            <div key={t}>
              <dt className="t-name font-display font-semibold">{t}</dt>
              <dd className="mt-2 leading-relaxed text-muted-foreground">{d}</dd>
            </div>
          ))}
        </dl>
        <h2 className="t-title mt-24">How it works</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-4">
          {STEPS.map(([t, d]) => (
            <li key={t} className="border-t-2 border-primary pt-5">
              <h3 className="t-name">{t}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{d}</p>
            </li>
          ))}
        </ol>
        <h2 className="t-title mt-24">Who it is for</h2>
        <dl className="mt-10 grid gap-x-14 gap-y-9 md:grid-cols-2">
          {AUDIENCE.map(([t, d]) => (
            <div key={t}>
              <dt className="text-lg font-semibold">{t}</dt>
              <dd className="mt-1.5 max-w-[52ch] leading-relaxed text-muted-foreground">{d}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-24 grid gap-8 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14">
          <h2 className="t-title">Questions about Socioverse</h2>
          <Faq items={SOCIOVERSE_FAQ} />
        </div>
      </section>
    </>
  );
};

export default Work;

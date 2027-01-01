import { useState } from "react";
import { Link } from "react-router-dom";
import { Pause, Play } from "lucide-react";
import type { Review } from "@/lib/reviews";
import { GROUPS, withNotes, type Company } from "@/lib/worked-with";
import { Words } from "./motion";
import { RunningRow } from "./RunningRow";

const Partner = () => <span className="block w-max rounded-full px-2.5 py-0.5 text-[0.8rem] font-semibold leading-normal [word-spacing:normal] ring-[1.5px] ring-inset ring-current">Venture partner</span>;

/** A name on two lines, larger when it stands alone. With a tag under it, the name keeps to one, so every company is as tall as a logo. */
const Name = ({ text, partner, alone }: { text: string; partner?: boolean; alone?: boolean }) => (
  <span className={`font-display font-semibold tracking-[-0.01em] ${alone ? "text-center text-[1.75rem] leading-[1.05] md:text-[2.25rem]" : "text-[1.3rem] leading-[1.1] md:text-[1.65rem]"}`}>
    <span className={`block ${partner ? "w-max" : "w-min"}`}>{text}</span>
    {partner && <span className="mt-1.5 block font-sans tracking-normal"><Partner /></span>}
  </span>
);

/** The logo as its owner drew it. A company without one is set in the site's own type. */
const Mark = ({ c }: { c: Company }) => {
  if (!c.logo) return <Name text={c.name} partner={c.partner} alone />;
  const { src, w, h, round, solid } = c.logo;
  // A logo that says the name stands alone, and a very long one gets the whole width. A picture leaves room for the words beside it.
  const size = c.label || solid ? "h-14 w-auto md:h-16" : `h-auto max-h-16 w-auto md:max-h-20 ${w / h > 5 ? "max-w-full" : "max-w-[11.5rem] md:max-w-[14.25rem]"}`;
  return (
    <>
      <img src={src} alt={c.label === c.name ? "" : c.name} width={w} height={h} loading="lazy" decoding="async" draggable={false} className={`${size} ${round ? "rounded-full bg-[#F5B642]" : solid ? "rounded-xl" : ""}`} />
      {c.label && <Name text={c.label} partner={c.partner} />}
    </>
  );
};

const Companies = () => (
  <ul className="run-list">
    {GROUPS.map((g) => (
      <li key={g.title} className={`flex flex-col items-center justify-between gap-6 rounded-[1.5rem] p-5 pt-6 md:gap-8 md:rounded-[1.75rem] md:p-7 md:pt-8 ${g.companies.length === 1 ? "run-one" : ""} ${g.tone}`}>
        <h3 className="text-lg leading-tight md:text-xl">{g.title}</h3>
        <ul className="run-names">
          {g.companies.map((c) => (
            <li key={c.name} className="flex h-16 min-w-0 items-center gap-3 md:h-20 md:gap-4">
              <Mark c={c} />
            </li>
          ))}
        </ul>
      </li>
    ))}
  </ul>
);

const Quotes = ({ reviews }: { reviews: Review[] }) => (
  <ul className="run-list">
    {reviews.map(withNotes).map((r) => (
      <li key={r.id} className="run-quote">
        <Link to={`/reviews/${r.id}`} draggable={false} className="on-noon flex h-full flex-col justify-between gap-6 rounded-[1.5rem] p-6 md:rounded-[1.75rem] md:p-7">
          <blockquote className={`font-display font-medium ${r.quote.length < 60 ? "text-[1.7rem] leading-[1.25] md:text-[2rem]" : "text-[1.2rem] leading-[1.35] md:text-[1.35rem]"}`}>
            “{r.parts[0]}
            {r.parts[1] && <mark className="marker">{r.parts[1]}</mark>}
            {r.parts[2]}”
          </blockquote>
          <div className="flex items-center gap-4">
            {r.face && <img src={r.face} alt="" width={48} height={48} loading="lazy" decoding="async" draggable={false} className="h-12 w-12 shrink-0 rounded-full object-cover" />}
            <div className="min-w-0 leading-snug">
              <p className="font-semibold">{r.author}</p>
              <p className="text-muted-foreground">{r.role}</p>
              {r.about && <p className="text-muted-foreground">{r.about}</p>}
              {r.partner && <p className="mt-2"><Partner /></p>}
            </div>
          </div>
        </Link>
      </li>
    ))}
  </ul>
);

/**
 * Who he has worked with, then what people said. Both run; one button stops both. The names go right and the quotes go left, slower, because
 * they are read. The lead quote stands still above the others and is never among them, so no quote is on the page twice.
 */
export const WorkedWith = ({ reviews }: { reviews: Review[] }) => {
  const [stopped, setStopped] = useState(false);
  const lead = withNotes(reviews.find((r) => r.author === "Norton Wong") ?? reviews[0]);
  // Work for others first, then the two about his own app.
  const others = reviews.filter((r) => r.id !== lead.id);
  const aboutApp = (r: Review) => /Socioverse/.test(r.quote);
  const Icon = stopped ? Play : Pause;
  const keyed = lead.parts[1] !== "";
  return (
    <>
      <section className="overflow-hidden bg-paper pb-10 md:pb-16">
        <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div>
            <h2 className="t-title">Who I've worked with.</h2>
            <p className="t-lead mt-5">My work with other companies, separate from the products above.</p>
          </div>
          <button type="button" onClick={() => setStopped((s) => !s)} className="btn btn-line btn-sm run-control !gap-2.5">
            <Icon aria-hidden="true" className="h-4 w-4" fill="currentColor" strokeWidth={0} />
            {stopped ? "Play" : "Pause"}
          </button>
        </div>
        <div className="mt-8 md:mt-10">
          <RunningRow speed={56} copies={3} back stopped={stopped}>
            <Companies />
          </RunningRow>
        </div>
      </section>

      <section className="px-2 sm:px-3">
        <h2 className="sr-only">What people say</h2>
        <div className="panel on-plum my-2 sm:my-3">
          <div className="wrap pt-16 md:pt-20">
            <figure>
              <blockquote className="lit font-display text-[clamp(1.5rem,1rem+2vw,2.75rem)] font-semibold leading-[1.15]">
                <Words text={`“${lead.quote}”`} strong={keyed ? [lead.parts[0].trim().split(/\s+/).length, lead.parts[1].split(" ").length] : undefined} />
              </blockquote>
              <figcaption className="mt-6">
                <span className="font-semibold">{lead.author}</span>
                <span className="block text-muted-foreground">{lead.role}</span>
                {lead.about && <span className="block text-muted-foreground">{lead.about}</span>}
              </figcaption>
            </figure>
          </div>
          <div className="mt-10 md:mt-14">
            <RunningRow speed={40} copies={3} stopped={stopped}>
              <Quotes reviews={[...others.filter((r) => !aboutApp(r)), ...others.filter(aboutApp)]} />
            </RunningRow>
          </div>
          <div className="wrap pb-14 pt-8 md:pb-16">
            <Link to="/reviews" className="link inline-block py-1 font-semibold">
              Read every review
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

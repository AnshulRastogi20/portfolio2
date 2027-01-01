import { useState } from "react";
import { Link } from "react-router-dom";
import { Pause, Play } from "lucide-react";
import type { Review } from "@/lib/reviews";
import { GROUPS, withNotes, type Company } from "@/lib/worked-with";
import { Words } from "./motion";
import { RunningRow } from "./RunningRow";

const Partner = () => <span className="shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold ring-[1.5px] ring-inset ring-current">Venture partner</span>;

/** The logo as its owner drew it. A company without one is set in the site's own type. */
const Mark = ({ c }: { c: Company }) => {
  const name = <span className="whitespace-nowrap font-display text-[1.9rem] font-semibold leading-none tracking-[-0.015em] md:text-[2.6rem]">{c.name}</span>;
  if (!c.logo) return name;
  const { src, w, h, plate, round, solid, spell } = c.logo;
  const img = <img src={src} alt={spell ? "" : c.name} width={w} height={h} loading="lazy" decoding="async" draggable={false} className={`w-auto max-w-none ${plate ? "h-9 md:h-12" : "h-16 md:h-[5.25rem]"} ${round ? "rounded-full bg-[#F5B642]" : solid ? "rounded-2xl" : ""}`} />;
  return (
    <>
      {plate ? <span className="flex h-16 items-center rounded-2xl bg-white px-5 md:h-[5.25rem] md:px-7">{img}</span> : img}
      {spell && name}
    </>
  );
};

const Companies = () => (
  <ul className="run-list">
    {GROUPS.map((g) => (
      <li key={g.title} className={`panel flex flex-col justify-between gap-14 p-7 md:gap-20 md:p-10 ${g.tone}`}>
        <h3 className="whitespace-nowrap text-xl md:text-2xl">{g.title}</h3>
        <ul className="run-names">
          {g.companies.map((c) => (
            <li key={c.name}>
              <div className="flex h-16 items-center gap-4 md:h-[5.25rem] md:gap-5">
                <Mark c={c} />
                {c.partner && <Partner />}
              </div>
              <p className="mt-4 whitespace-nowrap md:text-lg">{c.work}</p>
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
        <Link to={`/reviews/${r.id}`} draggable={false} className="on-noon flex h-full flex-col justify-between gap-8 rounded-[1.75rem] p-7 md:p-9">
          <blockquote className={`font-display font-medium ${r.quote.length < 60 ? "text-[2rem] leading-[1.2] md:text-[2.5rem]" : "text-[1.35rem] leading-[1.35] md:text-[1.6rem]"}`}>
            “{r.parts[0]}
            {r.parts[1] && <mark className="marker">{r.parts[1]}</mark>}
            {r.parts[2]}”
          </blockquote>
          <div className="flex items-center gap-4">
            {r.face && <img src={r.face} alt="" width={56} height={56} loading="lazy" decoding="async" draggable={false} className="h-14 w-14 shrink-0 rounded-full object-cover" />}
            <div className="min-w-0 leading-snug">
              <p className="font-semibold">{r.author}</p>
              <p className="text-muted-foreground">{r.role}</p>
              {r.about && <p className="text-muted-foreground">{r.about}</p>}
              {r.partner && <p className="mt-2.5"><Partner /></p>}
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
            <p className="t-lead mt-5">My work for other companies: websites, software, ads and videos. It is separate from the products above.</p>
          </div>
          <button type="button" onClick={() => setStopped((s) => !s)} className="btn btn-line btn-sm run-control !gap-2.5">
            <Icon aria-hidden="true" className="h-4 w-4" fill="currentColor" strokeWidth={0} />
            {stopped ? "Play" : "Pause"}
          </button>
        </div>
        <div className="mt-10 md:mt-14">
          <RunningRow speed={64} back stopped={stopped}>
            <Companies />
          </RunningRow>
        </div>
      </section>

      <section className="px-2 sm:px-3">
        <h2 className="sr-only">What people say</h2>
        <div className="panel on-plum my-2 sm:my-3">
          <div className="wrap pt-24 md:pt-36">
            <figure>
              <blockquote className="lit font-display text-[clamp(1.75rem,1.1rem+3vw,3.7rem)] font-semibold leading-[1.1]">
                <Words text={`“${lead.quote}”`} strong={keyed ? [lead.parts[0].trim().split(/\s+/).length, lead.parts[1].split(" ").length] : undefined} />
              </blockquote>
              <figcaption className="mt-8 text-lg">
                <span className="font-semibold">{lead.author}</span>
                <span className="block text-muted-foreground">{lead.role}</span>
                {lead.about && <span className="block text-muted-foreground">{lead.about}</span>}
              </figcaption>
            </figure>
          </div>
          <div className="mt-16 md:mt-24">
            <RunningRow speed={40} copies={3} stopped={stopped}>
              <Quotes reviews={[...others.filter((r) => !aboutApp(r)), ...others.filter(aboutApp)]} />
            </RunningRow>
          </div>
          <div className="wrap pb-24 pt-12 md:pb-32">
            <Link to="/reviews" className="link inline-block py-1 font-semibold">
              Read every review
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

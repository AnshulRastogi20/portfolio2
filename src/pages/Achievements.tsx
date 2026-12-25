import { useState } from "react";
import { PageTop } from "@/components/PageParts";
import { Rise } from "@/components/motion";
import { ACHIEVEMENTS, RECEIPTS } from "@/lib/data";
import { usePage } from "@/lib/usePage";

const FILTERS = ["All", "Ventures", "Awards", "Certifications", "Recognition"];

const Achievements = () => {
  usePage("/achievements");
  const [filter, setFilter] = useState("All");
  const certificates = ACHIEVEMENTS.filter((a) => a.imageUrl);
  const visible = ACHIEVEMENTS.filter((a) => filter === "All" || a.category === filter);

  return (
    <>
      <PageTop tone="on-amber" title="Certificates, awards," behind="and proof of work." lead={<p>Receipts of curiosity. Each one represents real hours of focus.</p>} />

      <section className="wrap band">
        <h2 className="sr-only">Certificates</h2>
        <ul className="grid gap-5 md:grid-cols-3">
          {certificates.map((a, i) => (
            <li key={a.title}>
              <Rise delay={i * 90}>
                <figure>
                  <div className="tray">
                    <div className="shot aspect-[4/3] !bg-white p-3">
                      <img src={a.imageUrl} alt={`Certificate: ${a.title}`} loading={i ? "lazy" : undefined} decoding="async" className="!object-contain" />
                    </div>
                  </div>
                  <figcaption className="mt-4">
                    <span className="block font-display text-xl font-semibold leading-snug">{a.title}</span>
                    <span className="mt-1 block text-muted-foreground">
                      {a.issuer}, {a.date}
                    </span>
                  </figcaption>
                </figure>
              </Rise>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-paper">
        <div className="wrap band">
          <h2 className="t-title">Everything on the list</h2>
          <div role="group" aria-label="Show" className="mt-8 flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={`min-h-[48px] rounded-full px-5 font-medium transition-colors duration-300 ${filter === f ? "bg-foreground text-background" : "bg-background hover:bg-muted"}`}
              >
                {f}
              </button>
            ))}
          </div>
          <ul className="mt-10 grid gap-4 md:grid-cols-2" aria-live="polite">
            {visible.map((a) => (
              <li key={a.title} className="panel bg-background p-7 sm:p-8">
                <p className="flex justify-between gap-4 text-sm text-muted-foreground">
                  <span>{a.category}</span>
                  <span>{a.date}</span>
                </p>
                <h3 className="t-name mt-4">{a.title}</h3>
                <p className="mt-1 text-muted-foreground">{a.issuer}</p>
                {a.description && <p className="mt-3 break-words leading-relaxed">{a.description}</p>}
                {a.link && (
                  <a href={a.link} className="link mt-4 inline-block py-1 font-semibold">
                    View <span className="sr-only">{a.title}</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-2 py-2 sm:px-3 sm:py-3">
        <div className="panel on-night">
          <div className="wrap band">
            <h2 className="t-title max-w-[16ch]">What I've actually done.</h2>
            <p className="t-lead mt-5">Dated, and the ones that did not work are in here too. I think the wins only mean anything if the losses are on the same page.</p>
            <ol className="mt-12 md:mt-16">
              {RECEIPTS.map((r) => (
                <li key={r.title} className="grid gap-2 border-t border-border py-8 md:grid-cols-[minmax(0,3fr)_minmax(0,8fr)] md:gap-10">
                  <p className="font-display text-xl font-semibold text-brand">{r.date}</p>
                  <div>
                    <h3 className="t-name">{r.title}</h3>
                    <p className="mt-2 max-w-[62ch] text-lg leading-relaxed text-muted-foreground">{r.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
};

export default Achievements;

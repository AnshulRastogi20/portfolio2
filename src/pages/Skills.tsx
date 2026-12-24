import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Github } from "lucide-react";
import { PageTop } from "@/components/PageParts";
import { PROJECT_CATEGORIES, PROJECTS, SKILLS } from "@/lib/data";
import { usePage } from "@/lib/usePage";

const TRAYS = ["bg-[#F1DCE7]", "bg-[#FBE7B8]", "bg-[#CFE6E2]", "bg-[#E4E7E1]"];

const Skills = () => {
  usePage("/skills");
  const [active, setActive] = useState("web");
  const list = PROJECTS.filter((p) => p.category === active);
  // Projects with a picture lead, the rest follow as plain rows.
  const shown = [...list.filter((p) => p.coverUrl), ...list.filter((p) => !p.coverUrl)];

  return (
    <>
      <PageTop tone="on-morning" title="Three crafts." behind="One obsession with quality." lead={<p>I work across web, video and design, usually all three at once. Pick a craft to see the real projects.</p>}>
        <div role="group" aria-label="Choose a craft" className="mt-8 flex flex-wrap gap-2 md:mt-10">
          {PROJECT_CATEGORIES.map((c) => (
            <button
              key={c.slug}
              type="button"
              aria-pressed={active === c.slug}
              onClick={() => setActive(c.slug)}
              className={`min-h-[52px] rounded-full px-6 py-3 text-left font-semibold transition-colors duration-300 ${active === c.slug ? "bg-foreground text-background" : "bg-white/70 hover:bg-white"}`}
            >
              {c.title}
            </button>
          ))}
        </div>
      </PageTop>

      <section className="wrap band" aria-live="polite">
        <p className="t-lead">{PROJECT_CATEGORIES.find((c) => c.slug === active)?.desc}</p>
        <ul className="mt-10 grid gap-5 md:grid-cols-2">
          {shown.map((p, i) => (
            <li key={p.slug} className={`panel flex flex-col p-2.5 ${p.coverUrl ? TRAYS[i % 4] : "bg-paper"}`}>
              {p.coverUrl && (
                <div className="overflow-hidden rounded-[1.25rem] md:rounded-[1.7rem]">
                  <img src={p.coverUrl} alt={`${p.title}, the site`} width={1200} height={750} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover object-top" />
                </div>
              )}
              <div className="flex flex-1 flex-col px-4 pb-4 pt-6 sm:px-6">
                <h2 className="t-name">{p.title}</h2>
                <p className="mt-2 leading-relaxed text-foreground/80">{p.desc}</p>
                <p className="mb-5 mt-4 text-sm text-foreground/70">{p.stack.join(", ")}</p>
                {(p.demoUrl || p.githubUrl) && (
                  <p className="mt-auto flex flex-wrap gap-x-6">
                    {p.demoUrl && (
                      <a href={p.demoUrl} className="link inline-flex items-center gap-1 py-2 font-semibold">
                        Open <span className="sr-only">{p.title}</span> <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                      </a>
                    )}
                    {p.githubUrl && (
                      <a href={p.githubUrl} className="link inline-flex items-center gap-1.5 py-2 font-semibold">
                        Code <span className="sr-only">of {p.title}</span> <Github aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                      </a>
                    )}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="px-2 pb-2 sm:px-3 sm:pb-3">
        <div className="panel on-night">
          <div className="wrap band">
            <h2 className="t-title">What I use</h2>
            <dl className="mt-10 grid gap-x-14 gap-y-10 md:mt-14 md:grid-cols-2">
              {Object.entries(SKILLS).map(([cat, items]) => (
                <div key={cat} className="border-t border-border pt-6">
                  <dt className="text-muted-foreground">{cat}</dt>
                  <dd className="mt-3 font-display text-[clamp(1.35rem,1.1rem+0.9vw,1.9rem)] font-semibold leading-snug">{items.join(", ")}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-14 text-lg text-muted-foreground">
              Want to see how any of it works?{" "}
              <Link to="/courses" className="link font-semibold text-foreground">
                The whole AI Sight course is free
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export default Skills;

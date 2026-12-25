import { Link } from "react-router-dom";
import { PageTop } from "@/components/PageParts";
import { BtnArrow, Rise } from "@/components/motion";
import { SIGHT_URL } from "@/lib/catalog";
import { SERVICES } from "@/lib/data";
import { usePage } from "@/lib/usePage";

const TRAYS = ["bg-[#FBE7B8]", "bg-[#CFE6E2]", "bg-[#F1DCE7]", "bg-[#E4E7E1]", "bg-[#CFE6E2]", "bg-[#FBE7B8]"];

const Services = () => {
  usePage("/services");
  return (
    <>
      <PageTop
        tone="on-plum"
        title="Six systems I built"
        behind="for real businesses."
        lead={
          <>
            <p>Up N Running is the AI automation agency I run on my own. These are the things it delivered between June 2025 and June 2026.</p>
            <p>They are here as a record of what was built. What it offers today is on its own site.</p>
          </>
        }
      >
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
          <a href="https://www.upnrunning.in" className="btn btn-main">
            Visit Up N Running <BtnArrow />
          </a>
          <Link to="/contact" className="link py-2 font-semibold">
            Say hello
          </Link>
        </div>
      </PageTop>

      <section className="wrap band space-y-5">
        {SERVICES.map((s, i) => (
          <article key={s.slug} id={s.slug} className={`panel p-7 sm:p-10 lg:p-14 ${TRAYS[i]} ${s.videoUrl ? "grid items-center gap-10 md:grid-cols-2 md:gap-14" : ""}`}>
            <div className={`grid gap-7 ${s.videoUrl ? "" : "md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-14"}`}>
              <div>
                <h2 className="t-title">{s.name}</h2>
                <p className="mt-3 text-lg font-semibold">{s.tagline}</p>
                <p className="mt-4 max-w-[54ch] leading-relaxed text-foreground/80">{s.desc}</p>
                <p className="mt-4 text-sm text-foreground/70">Built 2025-26</p>
              </div>
              <ul className="list-disc space-y-2 self-center pl-5 text-lg">
                {s.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
            {s.videoUrl && (
              <Rise>
                <div className="tray">
                  <div className="shot aspect-video">
                    <iframe src={s.videoUrl} title={`${s.name} demo`} loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen className="h-full w-full border-0" />
                  </div>
                </div>
              </Rise>
            )}
          </article>
        ))}
      </section>

      <section className="px-2 pb-2 sm:px-3 sm:pb-3">
        <div className="panel on-night">
          <div className="wrap band grid gap-12 md:grid-cols-2 md:gap-16">
            <div>
              <h2 className="t-title">What all of this turned into</h2>
              <p className="t-lead mt-5">SIGHT: the full system I run my own companies on, installed for yours.</p>
              <a href={SIGHT_URL} className="btn btn-main mt-8">
                See SIGHT <BtnArrow />
              </a>
            </div>
            <div className="self-end">
              <h3 className="t-name">Want to build one of these yourself?</h3>
              <p className="mt-3 max-w-[46ch] text-lg leading-relaxed text-muted-foreground">
                That is what the course is. Fourteen lectures on YouTube, free, plus a workbook with every prompt and command in it.
              </p>
              <Link to="/courses" className="link mt-5 inline-block py-1 font-semibold">
                Open the free course
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Services;

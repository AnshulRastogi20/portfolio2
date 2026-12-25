import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Answer } from "@/components/Answer";
import { BtnArrow, Rise, Words } from "@/components/motion";
import { SITE, TIMELINE, VALUES, VENTURES } from "@/lib/data";
import { usePage } from "@/lib/usePage";

const ARENAS: [string, string, string][] = [
  ["In companies", "How they run, and why the same thing keeps going wrong in them.", "bg-[#CFE6E2]"],
  ["With people", "What was really being asked in a conversation that went badly.", "bg-[#F1DCE7]"],
  ["In life", "The decisions I put off, and the lies I told myself to do it.", "bg-[#FBE7B8]"],
];

/** The journey: the year stays in view while its story is read. */
const Journey = () => {
  const [now, setNow] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (!list.current) return;
    const items = [...list.current.children];
    const io = new IntersectionObserver(() => {
      const passed = items.filter((el) => el.getBoundingClientRect().top < window.innerHeight / 2).length;
      setNow(Math.max(0, passed - 1));
    }, { rootMargin: "99999px 0px -50% 0px" });
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <section id="journey" className="px-2 sm:px-3">
      <div className="panel on-night !overflow-visible">
        <div className="wrap band">
          <h2 className="t-title">How I got here.</h2>
          <div className="mt-6 md:mt-10 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12">
            <div aria-hidden="true" className="hidden md:block">
              <p className="sticky top-[40vh] font-display text-[clamp(3rem,6.2vw,5.6rem)] font-semibold leading-none text-brand tabular-nums">
                <span key={now} className="tick block">
                  {TIMELINE[now].year}
                </span>
              </p>
            </div>
            <ol ref={list}>
              {TIMELINE.map((t) => (
                <li key={t.year + t.title} className="border-t border-border py-9 md:py-14">
                  <p className="font-display text-xl font-semibold text-brand md:sr-only">{t.year}</p>
                  <h3 className="t-name mt-1 !text-[clamp(1.5rem,1.2rem+1.2vw,2.1rem)] md:mt-0">{t.title}</h3>
                  <p className="mt-3 max-w-[54ch] text-lg leading-relaxed text-muted-foreground">{t.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
};

const About = () => {
  usePage("/about");
  return (
    <>
      <section className="p-2 sm:p-3">
        <div className="panel on-teal">
          <div className="mx-auto grid w-full max-w-[1320px] gap-10 px-5 pb-10 pt-28 sm:px-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-center md:gap-14 md:pb-16 md:pt-32 lg:px-16">
            <div>
              <h1 className="t-hero">
                <span className="relative z-10 block">Perspective</span>
                <span className="behind-line block text-brand">is everything.</span>
              </h1>
              <div className="mt-6 max-w-[54ch] space-y-4 text-lg leading-relaxed text-muted-foreground md:mt-8 md:text-xl md:leading-relaxed">
                <p className="text-foreground">
                  I'm Anshul Rastogi, from {SITE.location}. I run several businesses on my own. Every week I find the problem behind the problem, in my companies, with people and in life.
                </p>
                <p>
                  I'm a systems architect and a builder. What I am mostly trying to do is build things I would use, and then explain them plainly enough that nobody feels stupid reading it. Most of what I know came from shipping things, including the ones that did not work. I am also doing a B.Tech in AI and ML at VIPS, Delhi.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
                <Link to="/products" className="btn btn-main">
                  See the products <BtnArrow />
                </Link>
                <Link to="/now" className="link py-2 font-semibold">
                  What I'm doing now
                </Link>
              </div>
            </div>
            <div className="tray mx-auto w-full max-w-[460px]">
              <div className="shot eye-open aspect-square" style={{ "--ex": "50%" } as CSSProperties}>
                <img src="/media/anshul-square.webp" alt="Anshul Rastogi at his desk, making a point with one hand" width={1080} height={1080} fetchPriority="high" className="settle" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Answer path="/about" />

      <section className="wrap band">
        <p className="lit max-w-[22ch] font-display text-[clamp(2rem,1.2rem+3.6vw,4.4rem)] font-semibold leading-[1.05]">
          <Words text="I find the problem behind the problem. It is how I think, not a topic I picked." />
        </p>
        <ul className="mt-14 grid gap-4 md:mt-20 md:grid-cols-3">
          {ARENAS.map(([t, d, tray], i) => (
            <li key={t}>
              <Rise delay={i * 90} className={`panel h-full p-7 sm:p-9 ${tray}`}>
                <h2 className="t-name">{t}</h2>
                <p className="mt-3 text-lg leading-relaxed text-foreground/80">{d}</p>
              </Rise>
            </li>
          ))}
        </ul>
        <p className="t-lead mt-10">Where I want to take founders: a company that doesn't need you as the bottleneck.</p>
      </section>

      <Journey />

      <section className="wrap band">
        <h2 className="t-title">Three things I try to hold to.</h2>
        <p className="t-lead mt-5">My north star: do work I'm proud of, with people I respect, in service of an audience I genuinely care about.</p>
        <div className="mt-10 md:mt-14">
          {VALUES.map((v) => (
            <article key={v.title} className="grid gap-4 border-t border-border py-9 last:border-b md:grid-cols-[minmax(0,3fr)_minmax(0,8fr)] md:gap-10 md:py-12">
              <h3 className="t-name">{v.title}</h3>
              <div>
                <p className="font-display text-[clamp(1.5rem,1.1rem+1.6vw,2.4rem)] font-semibold leading-[1.15]">{v.first}</p>
                <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-muted-foreground">{v.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-paper">
        <div className="wrap band">
          <h2 className="t-title">What I've started.</h2>
          <ul className="mt-10 grid gap-x-14 md:mt-14 md:grid-cols-2">
            {VENTURES.map((v) => (
              <li key={v.name} className="border-t border-border">
                <a href={v.url} className="group block py-7">
                  <h3 className="t-name flex items-center justify-between gap-4">
                    {v.name}
                    <ArrowUpRight aria-hidden="true" className="h-5 w-5 shrink-0 transition-transform duration-500 [transition-timing-function:var(--ease)] group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={1.75} />
                  </h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{v.desc}</p>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-12 flex flex-wrap gap-x-8 gap-y-2 text-lg">
            {[["/work", "See the work"], ["/achievements", "Awards and certificates"], ["/reviews", "What people say"], ["/resume", "Resume"]].map(([to, label]) => (
              <Link key={to} to={to} className="link py-1 font-semibold">
                {label}
              </Link>
            ))}
          </p>
        </div>
      </section>
    </>
  );
};

export default About;

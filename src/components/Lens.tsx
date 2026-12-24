import { useEffect, useRef, useState } from "react";
import { useSeen } from "./motion";

/** What founders say, and the question behind it. His way of seeing, as something the visitor does. */
const PROBLEMS = [
  { said: "We need more leads.", behind: "Who answered the last ten?" },
  { said: "I'm busy all day.", behind: "Which decision are you putting off?" },
  { said: "This client is difficult.", behind: "What did you never write down?" },
  { said: "It isn't ready to launch.", behind: "Who are you scared to show it to?" },
];

const BIG = "px-6 text-center font-display text-[clamp(2.1rem,1.1rem+4.4vw,5rem)] font-semibold leading-[1.04] tracking-[-0.015em]";

export const Lens = () => {
  const [i, setI] = useState(0);
  const [mode, setMode] = useState<"shut" | "open" | "follow">("shut");
  const [wrap, seen] = useSeen<HTMLDivElement>("0px 0px -35% 0px");
  const plate = useRef<HTMLDivElement>(null);
  const { said, behind } = PROBLEMS[i];

  // The sentence is read first, then the lens opens on it.
  useEffect(() => {
    if (!seen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setMode("open");
    setMode("shut");
    const t = setTimeout(() => setMode("open"), 1300);
    return () => clearTimeout(t);
  }, [seen, i]);

  const place = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !plate.current) return;
    const box = plate.current.getBoundingClientRect();
    plate.current.style.setProperty("--x", `${e.clientX - box.left}px`);
    plate.current.style.setProperty("--y", `${e.clientY - box.top}px`);
  };

  return (
    <section id="see" className="wrap band">
      <h2 className="t-title max-w-[17ch]">What you say, and what I'd ask you next.</h2>
      <div ref={wrap} className="mt-10 grid gap-5 md:mt-14 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8">
        <div role="group" aria-label="Choose a problem" className="flex flex-wrap content-start gap-2 lg:flex-col lg:justify-center lg:gap-1">
          {PROBLEMS.map((p, n) => (
            <button
              key={p.said}
              type="button"
              aria-pressed={n === i}
              onClick={() => setI(n)}
              className={`min-h-[48px] rounded-full px-5 py-2.5 text-left font-medium transition-colors duration-300 lg:w-fit lg:text-lg ${n === i ? "bg-foreground text-background" : "bg-paper text-muted-foreground hover:text-foreground lg:bg-transparent"}`}
            >
              {p.said}
            </button>
          ))}
        </div>
        <div
          ref={plate}
          onPointerMove={(e) => {
            place(e);
            if (e.pointerType === "mouse" && mode === "open") setMode("follow");
          }}
          onPointerLeave={() => mode === "follow" && setMode("open")}
          className="panel on-teal relative grid min-h-[19rem] place-items-center sm:min-h-[24rem] lg:min-h-[29rem]"
        >
          <p aria-hidden="true" className={BIG}>
            {said}
          </p>
          <div
            aria-live="polite"
            className={`lens on-amber absolute inset-0 grid place-items-center ${mode === "follow" ? "lens-follow" : mode === "open" ? "lens-open" : ""}`}
            style={{ "--r": mode === "open" ? "120%" : mode === "follow" ? "clamp(110px, 12vw, 180px)" : "0px" } as React.CSSProperties}
          >
            <p className={BIG}>{behind}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";

/** Calls back once, when the element first comes on screen. */
export function useSeen<T extends HTMLElement>(margin = "0px 0px -12% 0px") {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setSeen(true);
      io.disconnect();
    }, { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [margin]);
  return [ref, seen] as const;
}

/** True only while the element is below the screen and has not been seen, so whatever is already visible never flashes. */
export function useWait<T extends HTMLElement>() {
  const [ref, seen] = useSeen<T>();
  const [below, setBelow] = useState(false);
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still && ref.current && ref.current.getBoundingClientRect().top > window.innerHeight) setBelow(true);
  }, [ref]);
  return [ref, below && !seen] as const;
}

export const Rise = ({ children, className = "", tilt, delay = 0 }: { children: ReactNode; className?: string; tilt?: string; delay?: number }) => {
  const [ref, wait] = useWait<HTMLDivElement>();
  return (
    <div ref={ref} className={`rise ${wait ? "wait" : ""} ${className}`} style={{ "--tilt": tilt, transitionDelay: `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
};

/** The sentence, word by word. `how` is "lit" (follows the scroll) or "typed" (plays once). `strong` sets words in the brand colour: the first one's place, and how many. */
export const Words = ({ text, strong }: { text: string; strong?: [number, number] }) => {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <span key={i} className={strong && i >= strong[0] && i < strong[0] + strong[1] ? "text-brand" : undefined} style={{ "--i": i, "--p": i / words.length } as CSSProperties}>
          {w}{i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
};

export const BtnArrow = () => (
  <span className="btn-arrow" aria-hidden="true">
    <ArrowRight strokeWidth={1.75} />
  </span>
);

import { useEffect, useRef, useState, type ReactNode } from "react";

const STILL = "(prefers-reduced-motion: reduce)";
const EASE_MS = 350;
/** After a finger lets go: long enough to finish reading a line. */
const TOUCH_REST_MS = 2500;
/** A touch longer than this is a hold, not a tap. */
const HOLD_MS = 350;
/** React 18 has no `inert` of its own; as a plain attribute it works. */
const INERT = { inert: "" } as Record<string, string>;

/**
 * One row that runs forever (the .run styles are in index.css). The browser's own animation moves it, transform only. This code starts it when
 * the row is near the screen, eases it to a stop under a pointer, a finger or the keyboard, and lets it be dragged. The copies that fill the
 * loop are made at that moment: screen readers and the Tab key never meet them. With reduced motion, or without JavaScript, none of this runs
 * and the row is a plain wrapped list. `speed` is in pixels a second; `back` runs it to the right.
 */
export function RunningRow({ children, speed, copies = 2, back = false, stopped }: { children: ReactNode; speed: number; copies?: number; back?: boolean; stopped: boolean }) {
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const holds = useRef(new Set<string>());
  const settle = useRef<() => void>(() => {});
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = view.current;
    if (!el) return;
    const still = window.matchMedia(STILL);
    const near = new IntersectionObserver(([e]) => e.isIntersecting && !still.matches && setLive(true), { rootMargin: "400px 0px" });
    near.observe(el);
    const changed = () => {
      setLive(false);
      near.unobserve(el);
      if (!still.matches) near.observe(el);
    };
    still.addEventListener?.("change", changed);
    return () => {
      near.disconnect();
      still.removeEventListener?.("change", changed);
    };
  }, []);

  useEffect(() => {
    const el = view.current;
    const moving = track.current;
    const first = moving?.firstElementChild;
    if (!live || !el || !moving || !first || !moving.animate) return;
    const hold = holds.current;
    const stop = new AbortController();
    const on = { signal: stop.signal };

    // Lazy pictures outside the clipped edge would only load as they slide in.
    moving.querySelectorAll("img").forEach((img) => (img.loading = "eager"));

    let anim: Animation | null = null;
    let width = 0;
    let rate = 0;
    let frame = 0;
    let rest = 0;
    const lap = () => (width / speed) * 1000;

    // At a rate of exactly 0 a running animation forgets where it was, so a full stop is a pause.
    const setRate = (r: number) => {
      rate = r;
      if (!anim) return;
      if (r < 0.01) return anim.pause();
      anim.playbackRate = r;
      if (anim.playState === "paused") anim.play();
    };
    const ramp = () => {
      cancelAnimationFrame(frame);
      const to = hold.size ? 0 : 1;
      const from = rate;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / EASE_MS));
        setRate(from + (to - from) * (1 - (1 - t) ** 3));
        if (t < 1) frame = requestAnimationFrame(step);
      };
      if (from !== to) frame = requestAnimationFrame(step);
    };
    const add = (k: string) => {
      hold.add(k);
      ramp();
    };
    const drop = (k: string) => {
      hold.delete(k);
      ramp();
    };
    settle.current = ramp;

    /** Moves the row to the left by this many pixels, whichever way it runs. */
    const shift = (px: number) => {
      if (!anim || !width) return;
      const now = Number(anim.currentTime ?? 0) + ((back ? -px : px) / speed) * 1000;
      anim.currentTime = ((now % lap()) + lap()) % lap();
    };

    /** Brings one item of the real list into view. It never wraps round the loop: past the seam a copy would be on screen in its place. */
    const show = (item: Element) => {
      if (!anim || !width) return;
      const at = Math.min(width - 1, Math.max(0, item.getBoundingClientRect().left - first.getBoundingClientRect().left - 24));
      anim.currentTime = ((back ? width - at : at) / speed) * 1000;
    };

    const build = () => {
      const w = first.getBoundingClientRect().width;
      if (!w || Math.abs(w - width) < 0.01) return;
      const at = anim && width ? (Number(anim.currentTime ?? 0) % lap()) / lap() : 0;
      anim?.cancel();
      width = w;
      const ends = [{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(${-w}px,0,0)` }];
      anim = moving.animate(back ? ends.reverse() : ends, { duration: lap(), iterations: Infinity });
      anim.currentTime = at * lap();
      setRate(rate);
    };
    build();
    ramp();
    const size = new ResizeObserver(build);
    size.observe(first);
    const seen = new IntersectionObserver(([e]) => (e.isIntersecting ? drop("away") : add("away")));
    seen.observe(el);

    el.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && add("hover"), on);
    el.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && drop("hover"), on);

    el.addEventListener("focusin", (e) => {
      const target = e.target as HTMLElement;
      if (!target.matches(":focus-visible")) return;
      add("focus");
      // The browser scrolls a clipped box to show what has focus. The row is moved instead, so the loop stays whole.
      el.scrollLeft = 0;
      const item = target.closest("li") ?? target;
      const box = item.getBoundingClientRect();
      const edge = el.getBoundingClientRect();
      if (box.left < edge.left || box.right > edge.right) show(item);
    }, on);
    el.addEventListener("focusout", () => drop("focus"), on);
    el.addEventListener("scroll", () => (el.scrollLeft = 0), on);

    let id = -1;
    let x = 0;
    let moved = 0;
    let since = 0;
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      rest = window.setTimeout(() => drop("held"), e.pointerType === "mouse" ? 0 : TOUCH_REST_MS);
    };
    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      id = e.pointerId;
      x = e.clientX;
      moved = 0;
      since = e.timeStamp;
      window.clearTimeout(rest);
      add("held");
    }, on);
    el.addEventListener("pointermove", (e) => {
      if (e.pointerId !== id) return;
      if (!e.buttons) return up(e);
      const dx = e.clientX - x;
      x = e.clientX;
      moved += Math.abs(dx);
      if (moved <= 6) return;
      if (!el.hasPointerCapture(id)) el.setPointerCapture(id);
      shift(-dx);
    }, on);
    // On the window: a mouse can be let go outside the row before the drag has captured it.
    window.addEventListener("pointerup", up, on);
    window.addEventListener("pointercancel", up, on);
    // The end of a drag is not a click on the card under it. Neither is a finger that held the row still to read it.
    el.addEventListener("click", (e) => {
      const held = (e as PointerEvent).pointerType === "touch" && e.timeStamp - since > HOLD_MS;
      if (moved > 6 || held) {
        e.preventDefault();
        e.stopPropagation();
      }
      moved = 0;
    }, { capture: true, signal: stop.signal });

    return () => {
      stop.abort();
      cancelAnimationFrame(frame);
      window.clearTimeout(rest);
      size.disconnect();
      seen.disconnect();
      anim?.cancel();
      settle.current = () => {};
      for (const k of ["away", "hover", "focus", "held"]) hold.delete(k);
    };
  }, [live, speed, back]);

  useEffect(() => {
    if (stopped) holds.current.add("button");
    else holds.current.delete("button");
    settle.current();
  }, [stopped]);

  return (
    <div ref={view} className="run" onDragStart={(e) => e.preventDefault()}>
      <div ref={track} className="run-track">
        <div className="run-set">{children}</div>
        {live &&
          Array.from({ length: copies - 1 }, (_, i) => (
            <div key={i} className="run-set" aria-hidden="true" {...INERT}>
              {children}
            </div>
          ))}
      </div>
    </div>
  );
}

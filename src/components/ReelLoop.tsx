import { useEffect, useRef } from "react";
import { useSeen } from "./motion";

/** Two reels the kit made, the newer one first (owner, 27 December 2026), silent and looping. Plays only while it is on screen, and not at all when the visitor asked for less motion. */
export const ReelLoop = ({ className }: { className: string }) => {
  const [box, seen] = useSeen<HTMLDivElement>("200px 0px");
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = video.current;
    if (!seen || !v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? void v.play()?.catch(() => {}) : v.pause()), { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [seen]);
  return (
    <div ref={box} className={`tray mx-auto ${className}`}>
      <div className="shot aspect-[9/16]">
        <video ref={video} src={seen ? "/media/reel-factory-both.mp4" : undefined} poster="/media/kit-frame.webp" muted loop playsInline preload="none" aria-label="Two reels the kit made, one after the other" data-no-track className="h-full w-full object-cover" />
      </div>
    </div>
  );
};

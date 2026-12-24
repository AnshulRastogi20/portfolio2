import { useEffect, useRef } from "react";
import { useSeen } from "./motion";

/** The kit's own reel, silent and looping. Plays only while it is on screen, and not at all when the visitor asked for less motion. */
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
        <video ref={video} src={seen ? "/media/reel-factory.mp4" : undefined} poster="/media/reel-factory-poster.webp" muted loop playsInline preload="none" aria-label="A reel the kit made" data-no-track className="h-full w-full object-cover" />
      </div>
    </div>
  );
};

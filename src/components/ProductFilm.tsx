import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { FILMS, type BuyerFilm, type Film, type FilmId } from "@/lib/films";
import type { ProductId } from "@/lib/productsForSale";
import { trackFilm } from "@/tracking";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** `kind` is the film's name in the site's counts (tracking/track.ts). */
export const Player = ({ id, film, kind, label }: { id: ProductId; film: BuyerFilm & Partial<Pick<Film, "chapters">>; kind: "sales film" | "buyer film"; label: string }) => {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  useEffect(() => trackFilm(video.current!, kind, id), [id, kind]);

  const play = (from?: number) => {
    const v = video.current!;
    if (from !== undefined) {
      const jump = () => {
        v.currentTime = from;
      };
      // Safari forgets a position set before it knows the film's length.
      if (v.readyState) jump();
      else v.addEventListener("loadedmetadata", jump, { once: true });
    }
    setStarted(true);
    v.focus({ preventScroll: true });
    // If the browser refuses, its own controls are there by now.
    v.play()?.catch(() => {});
  };

  return (
    <div data-place={kind} className="w-full">
      <div className="tray">
        <div className="shot relative aspect-video !bg-black">
          <video ref={video} src={film.video} poster={film.poster} controls={started} tabIndex={-1} playsInline preload="none" aria-label={label} className="h-full w-full object-contain">
            {film.captions && <track kind="captions" src={film.captions} srcLang="en" label="English" default />}
          </video>
          {!started && (
            <button type="button" data-no-track onClick={() => play()} className="group absolute inset-0 flex items-end p-3 sm:p-5">
              <span className="inline-flex min-h-[52px] items-center gap-3 rounded-full bg-[hsl(39_90%_61%)] pl-5 pr-6 font-semibold text-[hsl(220_12%_10%)] shadow-[0_14px_36px_-10px_rgb(0_0_0/0.8)] transition-transform duration-300 group-hover:scale-105">
                <Play aria-hidden="true" className="h-5 w-5 fill-current" strokeWidth={1.75} />
                Watch <span className="font-normal tabular-nums">{clock(film.seconds)}</span>
              </span>
            </button>
          )}
        </div>
      </div>
      {!!film.chapters?.length && (
        <ol aria-label="Chapters" className="mt-3">
          {film.chapters.map(([start, title]) => (
            <li key={start} className="border-b border-border last:border-0">
              <button type="button" onClick={() => play(start)} className="flex min-h-[44px] w-full items-center gap-4 px-2 py-2 text-left leading-snug hover:underline">
                <span className="w-10 shrink-0 text-sm tabular-nums text-muted-foreground">{clock(start)}</span>
                {title}
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};

/** The product's sales film, or nothing at all while it has none (lib/films.ts). Nothing of the film loads before Watch. */
export const ProductFilm = ({ id }: { id: FilmId }) => {
  const film = FILMS[id];
  return film && <Player id={id} film={film} kind="sales film" label="The film about this product" />;
};

import type { CATALOG } from "./catalog";
import { PACK_UPGRADE, type OrderId } from "./productsForSale";

export interface Film {
  /** The MP4 on Bunny: `${BUNNY}/<video id>/play_720p.mp4`. Never a file in this repo. */
  video: string;
  /** A 16:9 still in public/media, 1280 by 720. */
  poster: string;
  /** Length in whole seconds, shown beside Watch. */
  seconds: number;
  /** Where each part starts, in seconds, and its name. The first starts at 0. */
  chapters: [start: number, title: string][];
  /** Subtitles in public/media, a .vtt file. They are on from the start, so the film itself has none burned in. */
  captions: string;
}

export type FilmId = keyof typeof CATALOG;

/** The library "SIGHT VSL", which also holds the sales videos of upnrunning.in. Why there: docs/films.md. */
export const BUNNY = "https://vz-a3b2d507-ba6.b-cdn.net";

/**
 * The sales film of each product, played at the top of its page. null: there is no film, and the page shows no trace of one.
 * These are free to watch. The paid film inside One Chat never goes here. How to add one: docs/films.md.
 */
export const FILMS: Record<FilmId, Film | null> = {
  "one-chat": null,
  "ai-product": null,
  "reel-factory": null,
  "comment-to-customer": null,
  "zero-to-50": null,
  "ads-with-claude": null,
};

/** No chapters: on the order page the link to the free call stands directly under the film. `captions: null` only when the subtitles are in the picture. */
export type BuyerFilm = Omit<Film, "chapters" | "captions"> & { captions: string | null };
export type BuyerFilmId = "business-pack" | "live-call";

/**
 * The film about SIGHT on a buyer's order page. Only buyers of the pack or the First Job Call see it (owner, 26 December 2026): SIGHT is
 * for people who know the work by then, so a single product's page never has it. A product without its own file plays `shared`, and while
 * that is null too, the page shows no trace of a film. Never a price in it.
 */
export const BUYER_FILMS: Record<BuyerFilmId | "shared", BuyerFilm | null> = {
  // The 9-minute free-call film of 24 December 2026: the owner's choice until the 2-minute buyer film is recorded.
  shared: { video: `${BUNNY}/7940baa8-3d49-42a5-94a9-3922469e770b/play_720p.mp4`, poster: "/media/film-sight.webp", seconds: 540, captions: null },
  "business-pack": null,
  "live-call": null,
};

/** Whose order page leads to SIGHT. An upgrade is the pack. */
const sightStepOf = (id: OrderId): BuyerFilmId | null => (id === "business-pack" || id === PACK_UPGRADE ? "business-pack" : id === "live-call" ? id : null);
export const leadsToSight = (id: OrderId): boolean => sightStepOf(id) !== null;
export const buyerFilm = (id: OrderId): BuyerFilm | null => {
  const film = sightStepOf(id);
  return film && (BUYER_FILMS[film] ?? BUYER_FILMS.shared);
};

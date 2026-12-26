import type { CATALOG } from "./catalog";
import type { ProductId } from "./productsForSale";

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

/** No chapters: on the order page the link to the free call stands directly under the film. */
export type BuyerFilm = Omit<Film, "chapters">;
export type BuyerFilmId = "business-pack" | "live-call";

/**
 * The film about SIGHT on a buyer's order page, for the two purchases that lead to the free SIGHT call: the pack and the First Job Call.
 * The two may be the same file. null: that order page shows no trace of a film. Never a price in it.
 */
export const BUYER_FILMS: Record<BuyerFilmId, BuyerFilm | null> = {
  "business-pack": null,
  "live-call": null,
};

/** Single-product orders are outside this film's audience. Their pack upgrade offer is a separate change. */
export const buyerFilm = (id: ProductId): BuyerFilm | null => (id === "business-pack" || id === "live-call" ? BUYER_FILMS[id] : null);

import { existsSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { ComponentType } from "react";
import { CATALOG } from "@/lib/catalog";
import { BUNNY, BUYER_FILMS, FILMS, type BuyerFilm, type Film, type FilmId } from "@/lib/films";
import AiProduct from "@/pages/AiProduct";
import ClaudeCampaigns from "@/pages/ClaudeCampaigns";
import CommentToCustomer from "@/pages/CommentToCustomer";
import OneChat from "@/pages/OneChat";
import ReelFactory from "@/pages/ReelFactory";
import ZeroTo50 from "@/pages/ZeroTo50";
import { flushSiteEvents } from "@/tracking/siteEvents";
import { startTracking, stopTracking } from "@/tracking/track";

const PAGES: Record<FilmId, ComponentType> = {
  "one-chat": OneChat,
  "ai-product": AiProduct,
  "reel-factory": ReelFactory,
  "comment-to-customer": CommentToCustomer,
  "zero-to-50": ZeroTo50,
  "ads-with-claude": ClaudeCampaigns,
};
const ids = Object.keys(PAGES).filter((id) => id !== "one-chat") as FilmId[];
const real = { ...FILMS };
const made = (id: string): Film => ({
  video: `${BUNNY}/${id}/play_720p.mp4`,
  poster: `/media/film-${id}.webp`,
  seconds: 125,
  chapters: [[0, `Why ${id}`], [60, "What is inside"]],
  captions: `/media/film-${id}.vtt`,
});

let sentRows: { event: string; props: Record<string, unknown> }[] = [];
const filmRows = () => {
  flushSiteEvents();
  return sentRows.filter((r) => r.event.startsWith("film_"));
};
const open = (id: FilmId) => {
  window.history.replaceState(null, "", `/${id}`);
  const Page = PAGES[id];
  return render(<MemoryRouter initialEntries={[`/${id}`]}><Page /></MemoryRouter>).container;
};
const filmsOn = (page: HTMLElement) => [...page.querySelectorAll<HTMLVideoElement>('[data-place="sales film"] video')];
/** A video the test moves by hand: jsdom plays nothing. */
const tape = (v: HTMLVideoElement, length = 100) => {
  let now = 0;
  Object.defineProperty(v, "duration", { value: length });
  Object.defineProperty(v, "readyState", { value: 4 });
  Object.defineProperty(v, "currentTime", { get: () => now, set: (s: number) => { now = s; fireEvent(v, new Event("seeking")); } });
  return (to: number) => {
    now = to;
    fireEvent(v, new Event("timeupdate"));
  };
};

beforeEach(() => {
  sentRows = [];
  ids.forEach((id) => (FILMS[id] = null));
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (this: HTMLMediaElement) {
    this.dispatchEvent(new Event("play"));
    return Promise.resolve();
  });
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    if (String(url).includes("site_events")) sentRows.push(...JSON.parse(String(init?.body)));
    return Promise.resolve(Response.json({ currency: "USD", offers: {} }));
  });
});
afterEach(() => {
  flushSiteEvents();
  cleanup();
  stopTracking();
  Object.assign(FILMS, real);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("the sales films", () => {
  it("are listed once for each product with a page of its own", () => {
    expect(Object.keys(real).sort()).toEqual(Object.keys(CATALOG).sort());
  });

  it("each finished one is complete: on Bunny, with its files in the site and chapters in order", () => {
    const all: [string, (BuyerFilm & Partial<Pick<Film, "chapters">>) | null][] = [...Object.entries(real), ...Object.entries(BUYER_FILMS).map(([id, film]): [string, BuyerFilm | null] => [`sight ${id}`, film])];
    for (const [id, film] of all) {
      if (!film) continue;
      expect(film.video, id).toMatch(/^https:\/\/vz-a3b2d507-ba6\.b-cdn\.net\/[0-9a-f-]{36}\/play_\d+p\.mp4$/);
      // Only a buyer film may have its subtitles in the picture instead of a file.
      if (film.captions !== null || !id.startsWith("sight ")) expect(film.captions, id).toMatch(/\.vtt$/);
      for (const file of [film.poster, film.captions].filter((f) => f !== null)) expect(existsSync(`public${file}`), `${id}: public${file}`).toBe(true);
      const starts = (film.chapters ?? []).map(([start]) => start);
      expect(starts, id).toEqual([...new Set(starts)].sort((a, b) => a - b));
      expect(starts[0] ?? 0, id).toBe(0);
      expect(starts.at(-1) ?? 0, id).toBeLessThan(film.seconds);
    }
  });

  it("no film: the page has no player, no Watch button and no word about one", () => {
    for (const id of ids) {
      const page = open(id);
      expect(page.querySelector('[data-place="sales film"]'), id).toBeNull();
      expect(screen.queryByRole("button", { name: /^Watch/ }), id).toBeNull();
      expect(page.textContent, id).not.toMatch(/coming soon/i);
      cleanup();
    }
  });

  it("one film: it plays on its own page and on no other", () => {
    for (const filled of ids) {
      ids.forEach((id) => (FILMS[id] = id === filled ? made(id) : null));
      for (const id of ids) {
        const page = open(id);
        expect(filmsOn(page).map((v) => v.getAttribute("src")), `${filled} on ${id}`).toEqual(id === filled ? [made(id).video] : []);
        expect(page.querySelectorAll("h1"), id).toHaveLength(1);
        expect(page.querySelectorAll("#first-buy"), id).toHaveLength(1);
        cleanup();
      }
    }
  }, 60000);

  it("waits for Watch, then plays with controls, captions and a poster", () => {
    FILMS["ai-product"] = made("ai-product");
    const [film] = filmsOn(open("ai-product"));
    expect(film.preload).toBe("none");
    expect(film.autoplay).toBe(false);
    expect(film.controls).toBe(false);
    expect(film.getAttribute("poster")).toBe("/media/film-ai-product.webp");
    expect(film.querySelector("track")).toMatchObject({ kind: "captions", srclang: "en", default: true });
    fireEvent.click(screen.getByRole("button", { name: "Watch 2:05" }));
    expect(film.play).toHaveBeenCalledTimes(1);
    expect(film.controls).toBe(true);
    expect(screen.queryByRole("button", { name: /^Watch/ })).toBeNull();
  });

  it("a chapter starts the film there, also before the browser knows its length", () => {
    FILMS["zero-to-50"] = made("zero-to-50");
    const [film] = filmsOn(open("zero-to-50"));
    fireEvent.click(screen.getByRole("button", { name: /1:00 ?What is inside/ }));
    expect(film.play).toHaveBeenCalledTimes(1);
    fireEvent(film, new Event("loadedmetadata"));
    expect(film.currentTime).toBe(60);
  });

  it("every step names the product, once each", () => {
    for (const id of ids) {
      FILMS[id] = made(id);
      startTracking(() => {});
      const [film] = filmsOn(open(id));
      const playTo = tape(film);
      fireEvent.click(screen.getByRole("button", { name: /^Watch/ }));
      for (let s = 1; s <= 100; s++) playTo(s);
      fireEvent(film, new Event("ended"));
      const rows = filmRows();
      expect(rows.map((r) => r.event), id).toEqual(["film_play", "film_25", "film_50", "film_75", "film_complete"]);
      for (const r of rows) expect(r.props, id).toEqual({ film: "sales film", product: id });
      sentRows = [];
      cleanup();
      stopTracking();
    }
  });

  it("jumping to the end, or playing one part again and again, reaches no step", () => {
    FILMS["ai-product"] = made("ai-product");
    startTracking(() => {});
    const [film] = filmsOn(open("ai-product"));
    const playTo = tape(film);
    fireEvent.click(screen.getByRole("button", { name: /^Watch/ }));
    for (let round = 0; round < 5; round++) {
      for (let s = 1; s <= 10; s++) playTo(s);
      film.currentTime = 0;
    }
    film.currentTime = 98;
    playTo(99);
    playTo(100);
    fireEvent(film, new Event("ended"));
    expect(filmRows().map((r) => r.event)).toEqual(["film_play"]);
  });

  it("counts nothing without permission, and counts from Accept on when it comes during the film", async () => {
    FILMS["reel-factory"] = made("reel-factory");
    const [film] = filmsOn(open("reel-factory"));
    const playTo = tape(film);
    fireEvent.click(screen.getByRole("button", { name: /^Watch/ }));
    for (let s = 1; s <= 20; s++) playTo(s);
    expect(filmRows()).toEqual([]);
    await act(async () => startTracking(() => {}));
    for (let s = 21; s <= 30; s++) playTo(s);
    expect(filmRows().map((r) => r.event)).toEqual(["film_play", "film_25"]);
    stopTracking();
    for (let s = 31; s <= 100; s++) playTo(s);
    fireEvent(film, new Event("ended"));
    expect(filmRows()).toHaveLength(2);
  });
});

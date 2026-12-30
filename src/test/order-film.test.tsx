import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { BuyerFilm, BuyerFilmId } from "@/lib/films";

/** The film about SIGHT on the buyer's own page (/order): where it stands, whose file plays, and what is counted. */
interface Row {
  event: string;
  path: string;
  referrer: string | null;
  props: Record<string, unknown>;
}
const CALLS = ["live-call", "ads-call"];
const INVESTED = ["business-pack", "pack-upgrade", ...CALLS];
const SINGLES = ["ai-product", "reel-factory", "comment-to-customer", "zero-to-50", "ads-with-claude"];
/** The part of the address that opens the files. */
const OPENER = "abc-opens-the-files";
let rows: Row[];
let country: string;
let access: { status: number; body: Record<string, unknown> };

const made = (id: string): BuyerFilm => ({ video: `https://films.test/${id}.mp4`, poster: `/media/${id}.webp`, seconds: 120, captions: `/media/${id}.vtt` });
const bought = (product: string) => ({
  status: 200,
  body: { state: "open", product, name: `Name of ${product}`, items: [product], next: CALLS.includes(product) ? null : /pack/.test(product) ? "live-call" : "business-pack", files: [{ id: "a", label: "The files", name: "a.zip" }], booking: null, ref: "abc123def456" },
});

beforeEach(() => {
  rows = [];
  country = "US";
  localStorage.clear();
  sessionStorage.clear();
  vi.stubEnv("VITE_TRACK_HOSTS", "localhost");
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (this: HTMLMediaElement) {
    this.dispatchEvent(new Event("play"));
    return Promise.resolve();
  });
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    if (url.startsWith("/api/pay/access")) return Promise.resolve(Response.json(access.body, { status: access.status }));
    if (url === "/api/region") return Promise.resolve(Response.json({ country }));
    if (url.includes("site_events")) rows.push(...JSON.parse(String(init?.body)));
    return Promise.resolve(Response.json({ currency: "USD", offers: {} }));
  });
});
afterEach(() => {
  window.dispatchEvent(new Event("pagehide"));
  cleanup();
  delete (window as never as { fbq?: unknown }).fbq;
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** A fresh load of the buyer's own link, as after paying, with only these films set. */
async function open(product: string, films: Partial<Record<BuyerFilmId | "shared", BuyerFilm>> = {}, answer: typeof access = bought(product)) {
  cleanup();
  vi.resetModules();
  delete (window as never as { fbq?: unknown }).fbq;
  access = answer;
  const path = `/order?o=${product}&p=pay_1&k=${OPENER}`;
  window.history.replaceState(null, "", path);
  const { BUYER_FILMS } = await import("@/lib/films");
  for (const id of Object.keys(BUYER_FILMS) as (BuyerFilmId | "shared")[]) BUYER_FILMS[id] = films[id] ?? null;
  const { Tracking } = await import("@/tracking");
  const { default: Order } = await import("@/pages/Order");
  await act(async () => void render(<MemoryRouter initialEntries={[path]}><Tracking /><Order /></MemoryRouter>));
  await act(async () => {});
}
const film = () => document.querySelector("video");
const file = () => screen.getByRole("link", { name: /The files/ });
const callLinks = () => [...document.querySelectorAll<HTMLAnchorElement>('a[href*="upnrunning.in/sight/call"]')];
const follows = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
const sent = () => {
  window.dispatchEvent(new Event("pagehide"));
  return rows;
};
const click = (link: HTMLElement) => {
  const stay = (e: Event) => e.preventDefault();
  window.addEventListener("click", stay);
  fireEvent.click(link);
  window.removeEventListener("click", stay);
};
const clickCall = () => click(callLinks()[0]);

describe("the film about SIGHT on the order page", () => {
  it("leaves the closed pack out of a single buyer's offers and email description", async () => {
    await open("ai-product");
    expect(document.querySelector('a[href="/buy/business-pack"]')).toBeNull();
    expect(document.querySelector('a[href="/buy/ads-with-claude"]')).toBeNull();
    expect(document.body.textContent).not.toContain("one about The All-in-One Business Pack");
    expect(document.body.textContent).toContain("up to three emails");
  });
  it("set: files first, then the film, then the free call directly under it, for buyers of the pack and the call", async () => {
    for (const id of INVESTED) {
      await open(id, { shared: made("shared") });
      expect(film()!.getAttribute("src"), id).toBe("https://films.test/shared.mp4");
      expect(film()!.autoplay, id).toBe(false);
      expect(callLinks(), id).toHaveLength(1);
      const [call] = callLinks();
      expect(new URL(call.href).search, id).toBe(`?utm_source=sightofanshul&utm_medium=buyer_page&utm_campaign=${id.replace(/-/g, "")}_buyer&utm_content=order_page&utm_term=abc123def456`);
      expect([follows(file(), film()!), follows(film()!, call)], id).toEqual([true, true]);
      const player = film()!.closest('[data-place="buyer film"]')!;
      expect(player.nextElementSibling!.contains(call), id).toBe(true);
      expect(player.closest(".panel")!.textContent, id).not.toMatch(/\$|Rs|month/);
      expect(document.querySelectorAll(".on-morning"), id).toHaveLength(1);
    }
  }, 60000);

  it("has a subtitle track, or none when the subtitles are in the picture", async () => {
    await open("live-call", { shared: made("shared") });
    expect(film()!.querySelectorAll("track")).toHaveLength(1);
    await open("live-call", { shared: { ...made("shared"), captions: null } });
    expect(film()!.querySelectorAll("track")).toHaveLength(0);
  });

  it("missing: no player, no Watch, no placeholder; the files work, and the step is there to read", async () => {
    for (const id of INVESTED) {
      await open(id);
      expect(film(), id).toBeNull();
      expect(document.querySelector('[data-place="buyer film"]'), id).toBeNull();
      // The call is on sale, so a pack buyer has the no beside its offer; there is no other button.
      expect(screen.queryAllByRole("button").map((b) => b.textContent), id).toEqual(CALLS.includes(id) ? [] : ["No thanks"]);
      expect(document.body.textContent, id).not.toMatch(/coming soon/i);
      expect(file().getAttribute("href"), id).toBe(`/api/pay/download?o=${id}&p=pay_1&k=${OPENER}&f=a`);
      expect(callLinks(), id).toHaveLength(1);
    }
  }, 60000);

  it("never on the page of a single product, film or not: SIGHT comes after the pack", async () => {
    for (const id of SINGLES)
      for (const films of [{}, { shared: made("shared") }]) {
        await open(id, films);
        expect(file(), id).toBeVisible();
        expect([film(), callLinks().length], id).toEqual([null, 0]);
      }
  }, 60000);

  it("plays the product's own file, and the shared one for a product without", async () => {
    const films = { shared: made("shared"), "business-pack": made("business-pack") };
    for (const id of ["business-pack", "pack-upgrade"]) {
      await open(id, films);
      expect(film()!.getAttribute("src"), id).toBe("https://films.test/business-pack.mp4");
    }
    await open("live-call", films);
    expect(film()!.getAttribute("src")).toBe("https://films.test/shared.mp4");
    await open("live-call", { "business-pack": made("business-pack") });
    expect(film()).toBeNull();
  });

  it("is not on a refunded order or a broken link", async () => {
    const films = { shared: made("shared") };
    for (const state of ["refunded", "linked", "invalid"]) {
      await open("business-pack", films, { status: 403, body: { state } });
      expect(screen.getByRole("heading", { level: 1 }), state).toBeVisible();
      expect([film(), callLinks().length], state).toEqual([null, 0]);
    }
  });

  it("counts the play and the call click with the product, and never the address or Meta", async () => {
    await open("business-pack", { shared: made("shared") });
    fireEvent.click(screen.getByRole("button", { name: "Watch 2:00" }));
    clickCall();
    // Any other click on this page stays uncounted.
    click(file());
    expect(sent().map((r) => [r.event, r.path, r.referrer, r.props])).toEqual([
      ["film_play", "/order", null, { film: "buyer film", product: "business-pack" }],
      ["link_click", "/order", null, { label: "Book the free 15-minute call", to: "www.upnrunning.in/sight/call", place: "sight step", product: "business-pack" }],
    ]);
    expect(JSON.stringify(rows)).not.toContain(OPENER);
    expect(JSON.stringify(rows)).not.toContain("pay_1");
    expect((window as never as { fbq?: unknown }).fbq).toBeUndefined();
  });

  it("counts the call click also without a film", async () => {
    await open("pack-upgrade");
    clickCall();
    expect(sent().map((r) => [r.event, r.props.product])).toEqual([["link_click", "pack-upgrade"]]);
  });

  it("counts nothing where the law asks first, or after a no", async () => {
    const tryAll = async () => {
      await open("business-pack", { shared: made("shared") });
      fireEvent.click(screen.getByRole("button", { name: /^Watch/ }));
      clickCall();
      return sent();
    };
    country = "DE";
    expect(await tryAll()).toEqual([]);
    country = "US";
    const { saveChoice } = await import("@/tracking/consent");
    saveChoice("decline");
    expect(await tryAll()).toEqual([]);
  });
});

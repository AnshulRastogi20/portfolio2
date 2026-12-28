import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Suspense, lazy } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation, useNavigate, type NavigateFunction } from "react-router-dom";

/**
 * The tracking contract: one moment is one event, nothing runs without permission, and the ad tags reach the checkout.
 * What Meta's own script does with these calls is checked against the real script in a browser (docs/tracking/README.md), not here.
 */

interface SiteRow {
  id: string;
  event: string;
  path: string;
  props: Record<string, unknown>;
  utm: Record<string, string>;
}
type PixelCall = [string, string, Record<string, unknown>?, { eventID: string }?];

const PIXEL = "1824206505534137";
let siteRows: SiteRow[] = [];
let country: string | null = "US";
let go: NavigateFunction;

const pixelCalls = () => (((window as never as { fbq?: { queue: unknown[] } }).fbq?.queue ?? []) as PixelCall[]);
const metaEvents = (name?: string) => pixelCalls().filter((c) => c[0] === "track" && (!name || c[1] === name));

/** A fresh page load at `url`. */
async function load(url: string, env: Record<string, string> = {}, page: (m: typeof import("@/tracking")) => React.ReactNode = () => null) {
  vi.resetModules();
  vi.stubEnv("VITE_TRACK_HOSTS", "localhost");
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
  delete (window as never as { fbq?: unknown }).fbq;
  document.head.querySelectorAll("script").forEach((s) => s.remove());
  window.history.replaceState(null, "", url);
  const m = await import("@/tracking");
  const Sync = () => {
    go = useNavigate();
    const loc = useLocation();
    // The module reads the real address; a memory router keeps the test free of the browser's own history.
    window.history.replaceState(null, "", loc.pathname + loc.search);
    return null;
  };
  await act(async () => {
    render(
      <MemoryRouter initialEntries={[url]}>
        <Sync />
        <m.Tracking />
        <Routes>
          <Route path="*" element={page(m)} />
        </Routes>
      </MemoryRouter>,
    );
  });
  return m;
}
const visit = (path: string) => act(async () => go(path));
const sent = () => {
  window.dispatchEvent(new Event("pagehide"));
  return siteRows;
};
/** Closes the page as a browser does. Without the pagehide its queue stays, and its timer delivers into a later test. */
const leave = () => {
  window.dispatchEvent(new Event("pagehide"));
  cleanup();
};
const rows = (event: string) => sent().filter((r) => r.event === event);
/** Clicks, and returns the address the browser would have followed. */
const follow = (el: HTMLElement) => {
  const stop = (e: Event) => e.preventDefault();
  window.addEventListener("click", stop);
  fireEvent.click(el);
  window.removeEventListener("click", stop);
  return new URL((el as HTMLAnchorElement).href);
};

beforeEach(() => {
  siteRows = [];
  country = "US";
  localStorage.clear();
  sessionStorage.clear();
  document.cookie = "_fbp=; max-age=0";
  document.cookie = "_fbc=; max-age=0";
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    if (url === "/api/region") return Promise.resolve({ json: () => Promise.resolve({ country }) });
    if (url.startsWith("/api/pay/offers")) return Promise.resolve(Response.json({ currency: "USD", offers: {} }));
    siteRows.push(...(JSON.parse(String(init?.body)) as SiteRow[]));
    return Promise.resolve({ ok: true });
  });
});
afterEach(() => {
  leave();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("page views", () => {
  it("sends exactly one per public route, on landing and on every in-app move, with one id shared by both places", async () => {
    const { ROUTE_PATHS } = await import("@/lib/routes");
    const { isPrivatePath, isRedirectPath } = await import("@/tracking/config");
    const publicPaths = ["/", ...ROUTE_PATHS]
      .map((p) => (p === "*" ? "/no-such-page" : p.replace(/:\w+/, "example")))
      .filter((p) => !isPrivatePath(p) && !isRedirectPath(p));
    expect(publicPaths.length).toBeGreaterThan(18);

    await load(publicPaths[0]);
    for (const p of publicPaths.slice(1)) await visit(p);

    expect(rows("page_view").map((r) => r.path)).toEqual(publicPaths);
    expect(metaEvents("PageView").map((c) => c[3]!.eventID)).toEqual(rows("page_view").map((r) => r.id));
    expect(new Set(rows("page_view").map((r) => r.id)).size).toBe(publicPaths.length);
  });

  it("counts a page again when the visitor comes back to it, and not when only the query changes", async () => {
    await load("/about");
    await visit("/about?tab=2");
    await visit("/blog");
    await visit("/about");
    expect(rows("page_view").map((r) => r.path)).toEqual(["/about", "/blog", "/about"]);
  });

  it("does not count a page that only forwards, or the dashboard", async () => {
    await load("/uses");
    await visit("/about");
    await visit("/admin");
    await visit("/admin/login");
    expect(rows("page_view").map((r) => r.path)).toEqual(["/about"]);
    expect(metaEvents("PageView")).toHaveLength(1);
  });

  it("turns off Meta's own route counting and its repeat filter before the script can load", async () => {
    await load("/");
    const fbq = (window as never as { fbq: Record<string, unknown> }).fbq;
    expect(fbq.disablePushState).toBe(true);
    expect(fbq.allowDuplicatePageViews).toBe(true);
    expect(pixelCalls().slice(0, 2)).toEqual([["set", "autoConfig", false, PIXEL], ["init", PIXEL]]);
  });
});

describe("the pixel id", () => {
  it("is this site's own, never another business's", async () => {
    const { PIXEL_ID } = await import("@/tracking/config");
    expect(PIXEL_ID).toBe(PIXEL);
    // UP N RUNNING, Trikaal Web, AI Sight Web, Socioverse Tracker, the retired Socioverse one.
    expect(["1752106079190414", "3755317227951414", "1387520339378261", "2359379127840950", "1708609894006791"]).not.toContain(PIXEL_ID);
  });

  it("missing: the site still counts for itself and nothing at all goes to Meta", async () => {
    await load("/", { VITE_META_PIXEL_ID: "" });
    await visit("/about");
    expect(rows("page_view")).toHaveLength(2);
    expect((window as never as { fbq?: unknown }).fbq).toBeUndefined();
    expect(document.querySelector('script[src*="facebook"]')).toBeNull();
  });

  it("runs on the real site only", async () => {
    await load("/", { VITE_TRACK_HOSTS: "sightofanshul.com" });
    expect(sent()).toHaveLength(0);
    expect(pixelCalls()).toHaveLength(0);
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("in the test shop marks every row as a test and never loads the pixel", async () => {
    vi.doMock("@/tracking/config", async (original) => ({ ...(await original<typeof import("@/tracking/config")>()), PIXEL_ID: "", onTestHost: () => true }));
    await load("/reel-factory");
    vi.doUnmock("@/tracking/config");
    expect(rows("page_view").map((r) => r.props)).toEqual([{ test: 1 }]);
    expect(document.querySelector('script[src*="facebook"]')).toBeNull();
    const { isCounted, isTestHost } = await import("@/tracking/config");
    expect(["soa.upnrunning0.workers.dev", "x-soa.upnrunning0.workers.dev", "www.sightofanshul.com"].map((h) => [isTestHost(h), isCounted(h)])).toEqual([[true, true], [false, false], [false, false]]);
  });
});

describe("consent", () => {
  it("asks first in the EU and UK, and counts the page once Accept is pressed", async () => {
    country = "DE";
    await load("/about");
    expect(sent()).toHaveLength(0);
    expect(pixelCalls()).toHaveLength(0);
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Accept" })));
    expect(rows("page_view")).toHaveLength(1);
    expect(metaEvents("PageView")).toHaveLength(1);
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("asks first when the country is not known", async () => {
    country = null;
    await load("/");
    expect(sent()).toHaveLength(0);
    expect(screen.getByRole("region", { name: "Analytics choice" })).toBeInTheDocument();
  });

  it("Decline stops everything, drops what has not left, and is remembered", async () => {
    await load("/");
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Decline" })));
    expect(pixelCalls().at(-1)).toEqual(["consent", "revoke"]);
    await visit("/about");
    expect(sent()).toHaveLength(0);
    expect(metaEvents()).toHaveLength(1); // the landing, before the choice

    leave();
    await load("/");
    expect(sent()).toHaveLength(0);
    expect(pixelCalls()).toHaveLength(0);
  });

  it("?notrack=1 switches the browser off for good and never shows the question", async () => {
    await load("/?notrack=1");
    leave();
    await load("/about");
    expect(sent()).toHaveLength(0);
    expect(pixelCalls()).toHaveLength(0);
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("can be changed later from the privacy page", async () => {
    localStorage.setItem("soa.consent", "decline");
    const m = await load("/privacy");
    expect(screen.queryByRole("region")).toBeNull();
    await act(async () => m.askAgain());
    expect(screen.getByRole("region", { name: "Analytics choice" })).toBeInTheDocument();
  });
});

const AD = "?utm_source=meta&utm_medium=paid&utm_campaign=c1&utm_content=ad%20one&ad_id=11&adset_id=22&campaign_id=33&fbclid=CLICK.1";
const STORE = "https://www.socioverse.io/d/anshulrastogi/reel-factory";

describe("the ad tags", () => {
  const Links = () => (
    <section id="offer">
      <a href={STORE}>Store</a>
      <a href="https://www.upnrunning.in/sight?h=3#top">SIGHT</a>
      <a href="https://youtube.com/@sightofanshul">YouTube</a>
    </section>
  );
  const TAGS = { utm_source: "meta", utm_medium: "paid", utm_campaign: "c1", utm_content: "ad one", ad_id: "11", adset_id: "22", campaign_id: "33" };

  it.each([["Store"], ["SIGHT"]])("all reach the %s link, even after moving around the site", async (name) => {
    await load(`/${AD}`, {}, () => <Links />);
    document.cookie = "_fbp=fb.1.1.999";
    await visit("/about");
    const url = follow(screen.getByText(name));
    const got = Object.fromEntries(url.searchParams);
    expect(got).toMatchObject({ ...TAGS, fbclid: "CLICK.1", fbp: "fb.1.1.999" });
    expect(got.fbc).toMatch(/^fb\.1\.\d{13}\.CLICK\.1$/);
    if (name === "SIGHT") expect([got.h, url.hash]).toEqual(["3", "#top"]);
  });

  it("go through a real buy button, which is one checkout_opened and not also a click", async () => {
    vi.doMock("@/lib/productsForSale", () => {
      const p = { id: "reel-factory", name: "The Reel Factory", price: 19, checkoutUrl: STORE };
      return { PRODUCTS_FOR_SALE: [p], productForSale: () => p };
    });
    await load(`/reel-factory${AD}`, {}, (m) => <m.BuyLink product="reel-factory">Buy</m.BuyLink>);
    const url = follow(screen.getByText("Buy"));
    follow(screen.getByText("Buy"));
    vi.doUnmock("@/lib/productsForSale");

    expect(Object.fromEntries(url.searchParams)).toMatchObject({ ...TAGS, fbclid: "CLICK.1" });
    expect(rows("link_click")).toHaveLength(0);
    expect(rows("checkout_opened")).toHaveLength(1);
    const [call] = metaEvents("InitiateCheckout");
    expect(metaEvents("InitiateCheckout")).toHaveLength(1);
    expect(call[2]).toMatchObject({ content_ids: ["reel-factory"], value: 19, currency: "USD" });
    expect(call[3]!.eventID).toBe(rows("checkout_opened")[0].id);
  });

  it("keep the campaign but not the ids when the visitor said no", async () => {
    localStorage.setItem("soa.consent", "decline");
    document.cookie = "_fbp=fb.1.1.999";
    await load(`/${AD}`, {}, () => <Links />);
    expect(Object.fromEntries(follow(screen.getByText("Store")).searchParams)).toEqual(TAGS);
  });

  it("are stored only once tracking is allowed, and removed on a no", async () => {
    country = "DE";
    await load(`/${AD}`, {}, () => <Links />);
    expect(sessionStorage).toHaveLength(0);
    expect(Object.fromEntries(follow(screen.getByText("Store")).searchParams)).toEqual(TAGS);
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Accept" })));
    expect(sessionStorage.getItem("soa.tags")).toContain("CLICK.1");
    leave();
    const m = await load("/about", {}, () => <Links />); // a reload without the tags in the address
    expect(follow(screen.getByText("Store")).searchParams.get("fbclid")).toBe("CLICK.1");
    await act(async () => m.askAgain());
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Decline" })));
    expect(sessionStorage.getItem("soa.tags")).toBeNull();
    expect(Object.fromEntries(follow(screen.getByText("Store")).searchParams)).toEqual(TAGS);
  });

  it("survive a reload where the visitor has not answered and tracking is on by default", async () => {
    await load(`/${AD}`, {}, () => <Links />);
    leave();
    await load("/about", {}, () => <Links />);
    const got = follow(screen.getByText("Store")).searchParams;
    expect(got.get("fbclid")).toBe("CLICK.1");
    expect(got.get("fbc")).toMatch(/^fb\.1\.\d{13}\.CLICK\.1$/);
  });

  it("reach a checkout shown inside the page, where there is no click", async () => {
    const m = await load(`/workbook${AD}`);
    const got = Object.fromEntries(new URL(m.checkoutAddress(`${STORE}?embed=1`)).searchParams);
    expect(got).toMatchObject({ ...TAGS, fbclid: "CLICK.1", embed: "1" });
  });

  it("name this site when the visitor came without any, and leave other links alone", async () => {
    await load("/", {}, () => <Links />);
    expect(follow(screen.getByText("SIGHT")).searchParams.get("utm_source")).toBe("sightofanshul");
    expect(follow(screen.getByText("YouTube")).href).toBe("https://youtube.com/@sightofanshul");
  });

  it("drop a click id too long for the store instead of cutting it", async () => {
    await load(`/?utm_source=meta&fbclid=${"x".repeat(201)}`, {}, () => <Links />);
    const got = follow(screen.getByText("Store")).searchParams;
    expect([got.get("utm_source"), got.get("fbclid"), got.get("fbc")]).toEqual(["meta", null, null]);
  });
});

describe("products", () => {
  it("show no buy button until a checkout exists", async () => {
    await load("/ads-with-claude", {}, (m) => <m.BuyLink product="ads-with-claude">Buy</m.BuyLink>);
    expect(screen.queryByText("Buy")).toBeNull();
  });

  it("send one ViewContent per visit, after the page view, even when the answer about the country comes late", async () => {
    await load("/reel-factory", {}, (m) => {
      const Product = () => {
        m.useProductView("reel-factory");
        return null;
      };
      return <Product />;
    });
    expect(metaEvents().map((c) => c[1])).toEqual(["PageView", "ViewContent"]);
    expect(metaEvents("ViewContent")[0][2]).toMatchObject({ content_ids: ["reel-factory"], value: 19, currency: "USD" });
    expect(rows("product_view")).toHaveLength(1);
  });

  it("never report a Purchase from the browser", () => {
    const files = import.meta.glob("/src/**/*.{ts,tsx}", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
    const guilty = Object.entries(files).filter(([f, code]) => !f.includes("/test/") && /["'`]Purchase["'`]/.test(code));
    expect(guilty.map(([f]) => f)).toEqual([]);
  });
});

describe("clicks, forms and films", () => {
  it("go to the site's own analytics only, with where they were and where they led", async () => {
    await load("/", {}, () => (
      <>
        <nav><a href="/about">About</a></nav>
        <section id="hero"><button type="button">Play</button></section>
        <footer>
          <a href="mailto:someone@example.com">someone@example.com</a>
          <a href="https://youtube.com/@sightofanshul?si=x">YouTube</a>
        </footer>
      </>
    ));
    follow(screen.getByText("About"));
    fireEvent.click(screen.getByText("Play"));
    follow(screen.getByText("someone@example.com"));
    follow(screen.getByText("YouTube"));
    expect(rows("link_click").map((r) => r.props)).toEqual([
      { label: "About", to: "/about", place: "nav" },
      { label: "[email]", to: "mailto", place: "footer" },
      { label: "YouTube", to: "youtube.com/@sightofanshul", place: "footer" }, // a handle is not an email address
    ]);
    expect(rows("button_click").map((r) => r.props)).toEqual([{ label: "Play", place: "hero" }]);
    expect(metaEvents().map((c) => c[1])).toEqual(["PageView"]);
  });

  it("a form counts once it is saved, not when it is invalid or fails, and never carries what was typed", async () => {
    const save = vi.fn<() => Promise<{ error: Error | null }>>();
    vi.doMock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ insert: save }) } }));
    // Imported while rendering, so the page and the tracker come from the same fresh set of modules.
    const Contact = lazy(() => import("@/pages/Contact"));
    await load("/contact", {}, () => <Suspense><Contact /></Suspense>);
    await screen.findByRole("button", { name: /send/i }, { timeout: 20_000 });
    const form = document.querySelector("form")!;
    const send = () => act(async () => void fireEvent.submit(form));
    await send(); // empty
    const [name, email] = [...form.querySelectorAll("input")];
    fireEvent.change(name, { target: { value: "Priya Secret" } });
    fireEvent.change(email, { target: { value: "priya@secret.com" } });
    fireEvent.change(form.querySelector("textarea")!, { target: { value: "a secret question" } });
    save.mockResolvedValueOnce({ error: new Error("offline") });
    await send();
    expect(rows("form_submit")).toHaveLength(0);
    save.mockResolvedValueOnce({ error: null });
    await send();
    vi.doUnmock("@/integrations/supabase/client");
    expect(save).toHaveBeenCalledTimes(2);
    expect(rows("form_submit").map((r) => r.props)).toEqual([{ label: "contact" }]);
    expect(JSON.stringify([siteRows, pixelCalls()])).not.toMatch(/secret/i);
  });

  it("an address that holds an email is not reported to Meta", async () => {
    await load("/about?email=priya%40secret.com");
    expect(metaEvents()).toHaveLength(0);
    expect(rows("page_view")).toHaveLength(1);
    expect(JSON.stringify(siteRows)).not.toMatch(/secret/);
  });

  it("film progress is counted once per step, and a silent loop is not watching", async () => {
    const m = await load("/");
    const film = document.createElement("video");
    Object.defineProperty(film, "duration", { value: 100 });
    const at = (s: number) => {
      Object.defineProperty(film, "currentTime", { value: s, configurable: true });
      film.dispatchEvent(new Event("timeupdate"));
    };
    at(0);
    const stop = m.trackFilm(film, "intro");
    film.dispatchEvent(new Event("play"));
    [10, 26, 27, 80, 100].forEach(at);
    film.dispatchEvent(new Event("ended"));
    film.dispatchEvent(new Event("play"));
    stop();
    expect(sent().filter((r) => r.event.startsWith("film_")).map((r) => r.event)).toEqual(["film_play", "film_25", "film_50", "film_75", "film_complete"]);

    siteRows = [];
    film.loop = true;
    m.trackFilm(film, "loop");
    film.dispatchEvent(new Event("play"));
    expect(sent()).toHaveLength(0);
  });
});

describe("the region endpoint", () => {
  it("answers with the visitor's country and is never cached", async () => {
    const { GET } = await import("../../api/region.js");
    const ask = async (h: Record<string, string>) => GET(new Request("https://x.test/api/region", { headers: h }));
    expect(await (await ask({ "x-vercel-ip-country": "ae" })).json()).toEqual({ country: "AE" });
    const none = await ask({});
    expect(await none.json()).toEqual({ country: null });
    expect(none.headers.get("Cache-Control")).toBe("no-store");
  });
});

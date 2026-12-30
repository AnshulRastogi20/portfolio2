import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { ComponentType } from "react";
import { readFileSync } from "node:fs";
import config from "../../vercel.json";
import { ACHIEVEMENTS, NOW, PROJECTS, RECEIPTS, SERVICES, SOCIOVERSE_FAQ, TIMELINE, VALUES, VENTURES } from "@/lib/data";
import { MOVED, ORIGIN, pageFiles, PAGES, sitemapXml } from "@/lib/pages";
import { BLOG_POSTS } from "@/lib/posts";
import { PRODUCTS_FOR_SALE } from "@/lib/productsForSale";
import { REVIEWS } from "@/lib/reviews";
import { CATALOGUE } from "../../server/pay/catalogue.js";
import { prefetchRoute, ROUTE_PATHS } from "@/lib/routes";

// The database is unreachable in tests. Every page has to stand without it.
vi.mock("@/integrations/supabase/client", () => {
  const none = Promise.resolve({ data: null, error: new Error("offline") });
  const q: Record<string, unknown> = { then: none.then.bind(none) };
  for (const m of ["select", "order", "eq", "neq", "limit", "maybeSingle", "insert"]) q[m] = () => q;
  return {
    supabase: {
      from: () => q,
      functions: { invoke: () => none },
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) },
    },
  };
});

const PUBLIC = [...ROUTE_PATHS.filter((p) => !p.startsWith("/admin") && !p.includes(":") && p !== "*"), "/", "/blog/a-new-beginning", "/reviews/ankur-warikoo", `/reviews/${REVIEWS[3].id}`];

async function open(path: string) {
  window.history.replaceState(null, "", path);
  const { default: App } = await import("@/App");
  const view = render(<App />);
  await screen.findByRole("heading", { level: 1 }, { timeout: 30000 }).catch(() => {
    throw new Error(`${path} shows no main heading: ${document.body.textContent?.slice(0, 200)}`);
  });
  await act(async () => {});
  return view;
}

const isRoute = (path: string) => {
  const hit = (pattern: string) => new RegExp(`^${pattern.replace(/:[a-z]+/g, "[^/]+")}$`).test(path);
  return path === "/" || ROUTE_PATHS.filter((p) => p !== "*").some(hit);
};

afterEach(cleanup);
// As in newer Chrome, where scrolling answers with a Promise. An effect that returned it broke every move between pages.
window.scrollTo = (() => Promise.resolve()) as never;

describe("the site", () => {
  it("lists the Claude Code prompt once on the page of each product that has it in its files, and nowhere else", async () => {
    for (const p of PRODUCTS_FOR_SALE) {
      const { container } = await open(`/${p.id}`);
      const said = container.textContent!.match(/copy-paste Claude Code prompt/g)?.length ?? 0;
      expect(said, p.id).toBe(CATALOGUE[p.id].claudePrompt ? 1 : 0);
      cleanup();
    }
  }, 60000);

  /** Holds the wording only: no product file is in this repo, so check a new version by hand against its page (docs/checkout.md, "The reviewed files"). */
  it("says on each page what its reviewed download holds", async () => {
    const HOLDS: [string, RegExp[]][] = [
      ["one-chat", [/Get the folder free/, /The starter setup, ready to open/]],
      ["ai-product", [/guide is 47 pages/, /long version says the same with more detail, in 44/, /Five files/, /filled in for a made-up product/]],
      ["reel-factory", [/two example scripts/, /32-page guide/]],
      ["comment-to-customer", [/The guide, 52 pages/, /The long version, 40 pages/, /The ten flows/, /The rewrite prompt/, /A checklist and a weekly sheet/, /The sources and my tests/]],
      ["zero-to-50", [/42-page PDF, the six files and a table/]],
      ["business-pack", [/41-page guide/, /Five files come with it/, /free One Chat folder/]],
    ];
    for (const [id, said] of HOLDS) {
      const { container } = await open(`/${id}`);
      for (const line of said) expect(container.textContent, id).toMatch(line);
      cleanup();
    }
  }, 60000);

  // The owner, 27 December 2026: "Don't remove the old reel, just add this new one as the first preview and keep those both."
  it("plays both reels of the kit on its page, the new one first, from files that exist", async () => {
    const { existsSync } = await import("node:fs");
    const { container } = await open("/reel-factory");
    const reels = [...container.querySelectorAll<HTMLVideoElement>("video[controls]")];
    expect(reels.map((v) => v.getAttribute("src"))).toEqual(["/media/reel-factory-booking.mp4", "/media/reel-factory-full.mp4"]);
    for (const f of [...reels.flatMap((v) => [v.getAttribute("src"), v.getAttribute("poster")]), "/media/reel-factory-both.mp4"]) expect(existsSync(`public${f}`), f!).toBe(true);
    for (const path of ["/", "/reel-factory"]) {
      cleanup();
      expect((await open(path)).container.querySelectorAll("video[loop]"), path).toHaveLength(1);
    }
  }, 60000);

  it("opens every public page with one main heading, and every link inside the site leads to a real page", async () => {
    for (const path of PUBLIC) {
      const { container } = await open(path);
      expect(container.querySelectorAll("h1"), path).toHaveLength(1);
      if (path !== "/unsubscribe") expect(document.title, path).not.toBe("");
      for (const a of container.querySelectorAll<HTMLAnchorElement>("a[href]")) {
        const href = a.getAttribute("href")!;
        if (href.startsWith("#")) expect(container.querySelector(`[id="${href.slice(1)}"]`), `${path} ${href}`).not.toBeNull();
        else if (href.startsWith("/")) expect(isRoute(href.split("#")[0]), `${path} links to ${href}`).toBe(true);
        else expect(href, path).toMatch(/^(https:\/\/|mailto:|tel:)/);
      }
      for (const img of container.querySelectorAll("img")) expect(img.hasAttribute("alt"), `${path} ${img.src}`).toBe(true);
      cleanup();
    }
  }, 240000);

  it("keeps the course pages free of anything to buy", async () => {
    for (const path of ["/workbook", "/unsubscribe"]) {
      const { container } = await open(path);
      expect(container.textContent).not.toMatch(/\$\d|SIGHT|Products/);
      expect(container.querySelector('a[href="/products"]')).toBeNull();
      cleanup();
    }
  }, 30000);

  it("takes a visitor from every old address to its page, also when the move happens in the browser", async () => {
    for (const [from, to] of Object.entries(MOVED)) {
      await open(from.replace(":slug", "anything"));
      expect(window.location.pathname + window.location.hash, from).toBe(to);
      cleanup();
    }
  }, 120000);

  it("shows the post that was clicked, also when the database cannot answer", async () => {
    const { container } = await open("/blog/a-new-beginning");
    const next = BLOG_POSTS.find((p) => p.slug === "hackathon-journey")!;
    fireEvent.click(container.querySelector('main a[href="/blog/hackathon-journey"]')!);
    await waitFor(() => expect(container.querySelector("h1")!.textContent).toBe(next.title));
    expect(document.title).toBe(PAGES[`/blog/${next.slug}`].title);
    // The text itself is in the site, so the post is whole without the database.
    expect(container.querySelector("#story")!.textContent).toContain("Team 173, Aqualoop");
    expect(container.textContent).not.toContain("could not be loaded");
  }, 30000);

  // Free since 28 December 2026, and its film was stopped.
  it("gives One Chat away everywhere: no price on it, no film, and never one of the products that are counted", async () => {
    for (const path of ["/", "/products", "/business-pack", "/live-call", "/ai-product", "/one-chat", "/terms", "/refund-policy", "/now"]) {
      const { container } = await open(path);
      for (const a of container.querySelectorAll('a[href="/one-chat"]')) expect(a.textContent, path).not.toMatch(/\$\d|Rs \d/);
      expect(container.textContent, path).not.toMatch(/One Chat film|film (is|of one day|of one real day)|six (products|downloads)|\$19 setup|\$122|Rs 11,094/i);
      cleanup();
    }
  }, 60000);

  // The owner, 25 December 2026: "1 triple 9 plus 400 monthly until we get the first 3 to 5 clients everywhere."
  it("shows SIGHT at $1,999 plus $400 a month with its terms, and $4,999 only as the price after the founding clients", async () => {
    for (const path of ["/", "/products", "/live-call"]) {
      const { container } = await open(path);
      const text = container.textContent!;
      expect(text, path).toContain("$1,999 for the install, plus $400 a month for support. You pay for the install only after everything we agreed is set up and you're happy. Support means help, updates, and an alert to us if your system goes down, and you can stop it any month. For 90 days from the day you pay, for any reason, you can get back the install fee and every support month you paid. Your own server, database and AI bills go to you directly. The full promise is at upnrunning.in/sight.");
      // The old minimum contradicts the promise on upnrunning.in/sight.
      expect(text, path).not.toMatch(/at least (three|3) months|(three|3)[- ]month (minimum|support)|minimum of (three|3) months/i);
      expect(text.split("$4,999").length, path).toBe(text.split("After them the install is $4,999, one time.").length);
      expect(text, path).not.toMatch(/places? (is|are) left|first (three|four|five|\d) (companies|clients)/i);
      expect(container.querySelector("s, del, .line-through"), path).toBeNull();
      cleanup();
    }
    // Typed once: the pages read SIGHT_PRICE.
    for (const file of ["src/pages/Home.tsx", "src/pages/Products.tsx", "src/components/PageParts.tsx"]) expect(readFileSync(file, "utf8"), file).not.toMatch(/[14],999|\$400/);
  }, 30000);

  it("warms a page's code without throwing", () => {
    for (const p of ["/about", "/does-not-exist", "/"]) expect(() => prefetchRoute(p)).not.toThrow();
  });
});

describe("colours", () => {
  it("gives a white card inside a dark panel its own dark text", () => {
    const css = readFileSync("src/index.css", "utf8");
    const set = (name: string) => new Set([...css.matchAll(new RegExp(`\\.${name}[^{};]*\\{([^}]*)\\}`, "g"))].flatMap((m) => [...m[1].matchAll(/(--[a-z-]+):/g)].map((v) => v[1])));
    const white = set("on-noon");
    expect(set("on-teal").size).toBeGreaterThan(5);
    for (const token of set("on-teal")) expect(white.has(token), token).toBe(true);
  });
});

describe("addresses", () => {
  it("answers every old address on the server too, and only with pages that exist", () => {
    const served = Object.fromEntries(config.redirects.map((r) => [r.source, r.destination]));
    expect(served).toEqual({ "/shipping": "/delivery", ...MOVED });
    for (const to of Object.values(served)) expect(isRoute(to.split("#")[0]), to).toBe(true);
    // Every route the site had before the overhaul.
    for (const old of ["/about", "/skills", "/achievements", "/blog", "/blog/x", "/newsletter", "/workbook", "/privacy", "/unsubscribe", "/courses", "/courses/x", "/shop", "/shop/x", "/coaching", "/services", "/now", "/uses", "/contact", "/resume", "/careers", "/reviews", "/reviews/x"])
      expect(isRoute(old) || Object.keys(MOVED).some((m) => new RegExp(`^${m.replace(/:[a-z]+/, "[^/]+")}$`).test(old)), old).toBe(true);
  });

  it("has a title, a description and a sitemap line for every page", () => {
    for (const p of ROUTE_PATHS.filter((p) => !p.startsWith("/admin") && !p.includes(":") && p !== "*")) expect(PAGES[p], p).toBeTruthy();
    // Every address in the sitemap gets its own file, so a shared link shows its own title.
    const files = pageFiles(REVIEWS);
    for (const [, url] of sitemapXml(REVIEWS.map((r) => r.id)).matchAll(/<loc>([^<]+)/g)) expect(files[url.slice(ORIGIN.length)], url).toBeTruthy();
    expect(files["/reviews/norton-wong"].title).toContain("Norton Wong");
    expect(new Set(Object.values(PAGES).map((p) => p.title)).size).toBe(Object.keys(PAGES).length);
    for (const [path, p] of Object.entries(PAGES)) expect(p.description.length, path).toBeLessThan(170);
  });
});

/** The overhaul is an upgrade: what was real on the old site is still here (owner, 24 Dec 2026). */
describe("his story", () => {
  const textOf = async (load: () => Promise<{ default: ComponentType }>) => {
    const { default: Page } = await load();
    const text = render(<MemoryRouter><Page /></MemoryRouter>).container.textContent!.replace(/\s+/g, " ");
    cleanup();
    return text;
  };
  const all = (text: string, parts: string[]) => parts.forEach((p) => expect(text).toContain(p.replace(/\s+/g, " ")));

  it("never says clients paid him monthly", () => {
    expect(TIMELINE.map((t) => t.text).join(" ")).not.toMatch(/every month|retainer|recurring/i);
  });

  it("is told in full on its own pages", async () => {
    expect(TIMELINE).toHaveLength(15);
    const about = await textOf(() => import("@/pages/About"));
    all(about, [...TIMELINE.flatMap((t) => [t.year, t.title, t.text]), ...VALUES.flatMap((v) => [v.title, v.first, v.desc]), ...VENTURES.flatMap((v) => [v.name, v.desc])]);
    all(await textOf(() => import("@/pages/Achievements")), [...ACHIEVEMENTS.flatMap((a) => [a.title, a.issuer, a.date]), ...RECEIPTS.map((r) => r.text)]);
    all(await textOf(() => import("@/pages/Now")), [...NOW.items, ...NOW.before.flatMap((b) => b.items)].map((i) => i.text));
    all(await textOf(() => import("@/pages/Services")), SERVICES.flatMap((s) => [s.name, s.tagline, s.desc, ...s.bullets]));
    all(await textOf(() => import("@/pages/Work")), SOCIOVERSE_FAQ.map((f) => f.a));
    all(await textOf(() => import("@/pages/Skills")), PROJECTS.filter((p) => p.category === "web").map((p) => p.desc));
    all(await textOf(() => import("@/pages/Reviews")), REVIEWS.flatMap((r) => [r.quote, r.author, r.role!]));
  }, 30000);
});

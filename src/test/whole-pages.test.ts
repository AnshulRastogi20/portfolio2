import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { auditSite, ORIGIN } from "../../scripts/audit-pages.mjs";
import { pullContent } from "../../scripts/pull-content.mjs";
import { ANSWERS } from "@/lib/answers";
import { canonicalPath, PAGES, SHARE_IMAGE, sitemapXml } from "@/lib/pages";
import { BLOG_POSTS } from "@/lib/posts";
import { productForSale } from "@/lib/productsForSale";
import { REVIEWS } from "@/lib/reviews";
import { headFor, llmsTxt } from "@/seo/head";

interface Offer {
  price: number;
  priceCurrency: string;
  availability: string;
}
type Node_ = Record<string, unknown>;
const template = readFileSync("index.html", "utf8");
const filler = "Words about the work he does and what he found in it. ".repeat(8);
const meta = (p: string) => ({ title: `Title of ${p}`, description: `What ${p} is about.` });
const schemaOf = (html: string) => JSON.parse(html.match(/ld\+json">(.*?)<\/script>/s)![1])["@graph"] as Node_[];

let dir = "";
/** A small site without a fault: the front page and /about, linked both ways. */
const page = (p: string, body: string, own = meta(p), questions: { q: string; a: string }[] = []) => headFor(template, p, own, questions).replace('<div id="root"></div>', `<div id="root" data-page="${p}"><main id="main">${body}</main></div>`).replace(/<script type="module"[^>]*><\/script>/, "");
const put = (file: string, text: string) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};
const home = `<h1>Home</h1><p>${filler}</p><a href="/about">About</a>`;
const about = `<h1>About</h1><p>${filler}</p><a href="/">Home</a>`;
const map = (...paths: string[]) => paths.map((p) => `<url><loc>${ORIGIN}${p}</loc></url>`).join("");

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "soa-"));
  put("index.html", page("/", home));
  put("about/index.html", page("/about", about));
  put("404.html", page("/404", "<h1>Gone</h1>", { ...meta("/404"), hidden: true } as never));
  put("sitemap.xml", map("/", "/about"));
  put(SHARE_IMAGE.slice(1), "");
  put("_redirects", "/uses /about 301\n/shop/:slug /services 301\n");
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("the build stops", () => {
  const faults = () => auditSite(dir).faults.join("\n");
  const changed = (from: string | RegExp, to: string) => put("about/index.html", page("/about", about).replace(from, to));

  it("on nothing when the pages are whole", () => {
    expect(auditSite(dir)).toEqual({ faults: [], notes: [], pages: 2 });
  });

  it.each<[string, () => void, RegExp]>([
    ["a missing title", () => changed(/<title>[^<]*/, "<title>"), /\/about: has no title/],
    ["a missing description", () => changed("What /about is about.", ""), /has no description/],
    ["the same title twice", () => put("about/index.html", page("/about", about, meta("/"))), /same title/],
    ["two main headings", () => changed("<h1>About</h1>", "<h1>About</h1><h1>Again</h1>"), /2 main headings/],
    ["no main heading", () => changed("<h1>About</h1>", ""), /0 main headings/],
    ["an empty page", () => put("about/index.html", page("/about", "<h1>About</h1>")), /1 words without JavaScript/],
    ["a page still loading", () => changed("<h1>About</h1>", '<h1>About</h1><div aria-busy="true"></div>'), /still loading/],
    ["text hidden until JavaScript runs", () => changed("<p>", '<p style="opacity:0">'), /hides 1 parts/],
    ["another page's address", () => changed(`canonical" href="${ORIGIN}/about`, `canonical" href="${ORIGIN}/`), /as its own/],
    ["broken schema", () => changed('{"@context"', '{"@context'), /does not parse/],
    ["a made-up rating", () => changed('"@type":"ProfilePage"', '"aggregateRating":{"ratingValue":5},"@type":"ProfilePage"'), /claims reviews or a rating/],
    ["questions that are not on the page", () => put("about/index.html", page("/about", about, meta("/about"), [{ q: "Who?", a: "Me." }])), /FAQPage schema and the questions/],
    ["a page nothing links to", () => put("index.html", page("/", home.replace('href="/about"', 'href="/"'))), /\/about: no other page links to it/],
    ["a link to nowhere", () => changed('href="/"', 'href="/nowhere"'), /links to \/nowhere, which does not exist/],
    ["a link to a part that is not there", () => changed('href="/"', 'href="/#gone"'), /that part does not exist/],
    ["a link that only forwards", () => changed('href="/"', 'href="/shop/x"'), /links to \/shop\/x, which only forwards/],
    ["a page missing from the sitemap", () => put("sitemap.xml", map("/")), /\/about: not in the sitemap/],
    ["a forwarding address in the sitemap", () => put("sitemap.xml", map("/", "/about", "/uses")), /sitemap lists \/uses, which only forwards/],
    ["a missing 404 page", () => rmSync(path.join(dir, "404.html")), /404.html is missing/],
    ["something for sale on the workbook page", () => put("workbook/index.html", page("/workbook", `<h1>Workbook</h1><p>${filler}</p><a href="/products">Products</a>`)), /\/workbook: sells something/],
    ["the checkout frame drawn before the visitor's ad tags are known", () => put("workbook/index.html", page("/workbook", `<h1>Workbook</h1><p>${filler}</p><iframe src="https://www.socioverse.io/d/x"></iframe>`)), /\/workbook: has the checkout frame in the built file/],
  ])("on %s", (_, break_, expected) => {
    break_();
    expect(faults()).toMatch(expected);
  });

  it("not on the words of a post: those are a note", () => {
    put("index.html", page("/", `${home}<a href="/blog/x">Post</a>`));
    put("blog/x/index.html", page("/blog/x", '<h1>Post</h1><p>Short.</p><a href="/nowhere">gone</a>', meta("/")));
    put("sitemap.xml", map("/", "/about", "/blog/x"));
    const { faults: stop, notes } = auditSite(dir);
    expect(stop).toEqual([]);
    expect(notes.join("\n")).toMatch(/words without JavaScript[\s\S]*same title[\s\S]*\/nowhere, which does not exist/);
    // A post made wrong by the site itself still stops it.
    put("blog/x/index.html", page("/blog/x", "<p>No heading</p>"));
    expect(faults()).toMatch(/\/blog\/x: has 0 main headings/);
  });
});

describe("schema", () => {
  const own = (p: string) => schemaOf(headFor(template, p, PAGES[p], []));

  it("gives a product its real prices, and says it can be bought only when it can", () => {
    const p = productForSale("ai-product");
    const can = `https://schema.org/${p.checkoutUrl ? "InStock" : "OutOfStock"}`;
    const { offers } = own("/ai-product").find((n) => n["@type"] === "Product")!;
    expect((offers as Offer[]).map((o) => [o.price, o.priceCurrency, o.availability])).toEqual([[p.price, "USD", can], [p.priceInr, "INR", can]]);
    expect(own("/business-pack").some((n) => n["@type"] === "Product")).toBe(true);
  });

  it("names the course as free and a post with its own dates", () => {
    expect(own("/courses").find((n) => n["@type"] === "Course")).toMatchObject({ isAccessibleForFree: true, hasCourseInstance: { courseWorkload: "PT2H18M" } });
    expect(own("/blog/hackathon-journey").find((n) => n["@type"] === "BlogPosting")).toMatchObject({ datePublished: "2024-02-23", headline: "Aqualoop's Hackathon Journey - From Short Notice to Second Prize" });
  });

  it("cannot be ended early by a word on the page", () => {
    expect(headFor(template, "/about", { ...PAGES["/about"], description: "a </script> b" }, []).match(/<\/script>/g)).toHaveLength(template.match(/<\/script>/g)!.length + 1);
  });
});

describe("addresses", () => {
  it("counts a review once, whichever link opened it", () => {
    expect(canonicalPath("/reviews/norton-wong/", REVIEWS)).toBe(`/reviews/${REVIEWS.find((r) => r.author === "Norton Wong")!.id}`);
    expect(canonicalPath("/about/", REVIEWS)).toBe("/about");
  });

  it("dates only the posts in the sitemap, and lists every open page for AI assistants", () => {
    const xml = sitemapXml([]);
    expect(xml.match(/<lastmod>/g)).toHaveLength(BLOG_POSTS.length);
    expect(xml).not.toMatch(/\/(order|unsubscribe|admin|buy)/);
    expect(llmsTxt()).toContain(`${ORIGIN}/ai-product`);
    expect(llmsTxt()).not.toMatch(/\/(order|unsubscribe|admin|buy)/);
  });
});

it("answers stand on real pages, stay short and keep clear of the workbook", () => {
  expect(Object.keys(ANSWERS)).not.toContain("/workbook");
  for (const [p, a] of Object.entries(ANSWERS)) {
    expect(PAGES[p], p).toBeTruthy();
    expect(a.answer.split(" ").length, p).toBeLessThan(70);
    expect(a.question.endsWith("?"), p).toBe(true);
  }
});

describe("reading what /admin holds", () => {
  const post = { slug: "x", title: "T", excerpt: null, content: "C", published_at: "2026-01-02T00:00:00", updated_at: "2026-01-03T00:00:00", read_time: "1 min", category: "Tech", tags: ["a"], cover_url: null, images: [] };
  const review = { id: "1", quote: "Good.", author: "A", role: null, link: null, photo_url: null, video_url: null, featured: true };
  const warn = vi.fn();
  const run = (answer: (address: string) => Promise<Response>) => pullContent({ url: "https://db", key: "k", root: dir, fetcher: answer as never, warn });
  const both = (posts: unknown[], reviews: unknown[]) => run(async (address) => Response.json(address.includes("testimonials") ? reviews : posts));
  const saved = (file: string) => JSON.parse(readFileSync(path.join(dir, "src/content", file), "utf8"));

  // The test browser has no AbortSignal.timeout. Node, where the build runs, does.
  beforeEach(() => {
    vi.stubGlobal("AbortSignal", { timeout: () => undefined });
    mkdirSync(path.join(dir, "src/content"), { recursive: true });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("saves posts and reviews, and keeps the last copy when the database is silent or empty", async () => {
    expect(await both([post], [review])).toEqual({ posts: true, reviews: true });
    expect(saved("posts.json")).toEqual([{ slug: "x", title: "T", excerpt: "", date: "2026-01-02", updated: "2026-01-03", readTime: "1 min", category: "Tech", tags: ["a"] }]);
    expect(saved("reviews.json")).toEqual([review]);
    for (const silent of [async () => Promise.reject(new Error("offline")), async () => new Response("", { status: 503 }), async () => Response.json([])]) expect(await run(silent)).toEqual({ posts: false, reviews: false });
    expect(saved("posts.json")).toHaveLength(1);
    expect(saved("reviews.json")).toHaveLength(1);
  });

  it("leaves out a post whose address would not work, and says so", async () => {
    await both([post, { ...post, slug: "../my post" }], [review]);
    expect(saved("posts.json")).toHaveLength(1);
    expect(warn).toHaveBeenLastCalledWith(expect.stringContaining("../my post"));
  });
});

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";

/**
 * Reads the built pages the way a search engine or an AI crawler does, without running the site, and lists what would cost a page its
 * place. The build fails on any of it (vite.config.ts); scripts/verify-live.mjs asks the same of the live site.
 */
export const ORIGIN = "https://www.sightofanshul.com";
/** The course's own page: nothing to buy on it, and none of the site's links. */
const NO_PITCH = "/workbook";
const SELLS = /^\/(products|one-chat|ai-product|reel-factory|comment-to-customer|zero-to-50|ads-with-claude|live-call|ads-call|business-pack|buy)(\/|$)/;
/** Posts and reviews are written in /admin. What is wrong with their words is a note, so it can never hold up a fix to the site. */
const fromAdmin = (address) => /^\/(blog|reviews)\/./.test(address);
/** Words a page's own part must have. A review page holds one quote. */
const enough = (p) => (p.startsWith("/reviews/") ? 8 : 60);

const clean = (el) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();

/** What one page says about itself. */
export function readPage(html, address) {
  const { document } = new JSDOM(html).window;
  const attr = (sel, name) => document.querySelector(sel)?.getAttribute(name)?.trim() ?? "";
  const main = document.querySelector("#main");
  const text = clean(main);
  const schema = [];
  let brokenSchema = false;
  for (const block of document.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const data = JSON.parse(block.textContent);
      schema.push(...(data["@graph"] ?? [data]));
    } catch {
      brokenSchema = true;
    }
  }
  return {
    address,
    title: clean(document.querySelector("title")),
    titles: document.querySelectorAll("head title").length,
    description: attr('meta[name="description"]', "content"),
    canonical: attr('link[rel="canonical"]', "href"),
    canonicals: document.querySelectorAll('link[rel="canonical"]').length,
    noindex: /noindex/.test(attr('meta[name="robots"]', "content")),
    share: Object.fromEntries(["title", "description", "url", "image"].map((k) => [k, attr(`meta[property="og:${k}"]`, "content")])),
    card: attr('meta[name="twitter:card"]', "content"),
    h1: [...document.querySelectorAll("h1")].map(clean),
    words: text ? text.split(" ").length : 0,
    text,
    waiting: !!main?.querySelector('[aria-busy="true"]') || /could not be loaded|did not load/i.test(text),
    hidden: [...document.querySelectorAll('#root [style*="opacity:0"], #root [hidden]')].filter(clean).length,
    ids: new Set([...document.querySelectorAll("[id]")].map((e) => e.id)),
    links: [...document.querySelectorAll("#root a[href]")].map((a) => a.getAttribute("href")).filter((h) => !/^(mailto|tel):/.test(h)),
    oneChatLabels: [...document.querySelectorAll('#root a[href="/one-chat"]')].map(clean),
    files: [...document.querySelectorAll("#root img[src], #root source[srcset], head script[src], head link[rel=stylesheet]")].map((e) => e.getAttribute("src") ?? e.getAttribute("srcset") ?? e.getAttribute("href")),
    frames: document.querySelectorAll("#root iframe").length,
    questions: [...document.querySelectorAll("[data-faq] > details > summary")].map(clean),
    schema,
    brokenSchema,
  };
}

/** Faults in the words of one page. */
export function wordFaults(p) {
  const out = [];
  if (p.words < enough(p.address)) out.push(`${p.address}: has ${p.words} words without JavaScript`);
  if (p.waiting) out.push(`${p.address}: is still loading or shows an error in the built file`);
  return out;
}

/** Faults in how one page is made. */
export function pageFaults(p) {
  const out = [];
  const bad = (what) => out.push(`${p.address}: ${what}`);
  if (!p.title || p.titles !== 1) bad(p.title ? `has ${p.titles} titles` : "has no title");
  if (!p.description) bad("has no description");
  else if (p.description.length > 170) bad(`its description is ${p.description.length} characters, more than search shows`);
  if (p.canonicals !== 1 || p.canonical !== ORIGIN + p.address) bad(`names ${p.canonical || "no address"} as its own`);
  if (p.share.url !== p.canonical || p.share.title !== p.title || p.share.description !== p.description || !p.share.image || !p.card) bad("its share tags are missing or say something else");
  if (p.h1.length !== 1 || !p.h1[0]) bad(`has ${p.h1.length} main headings`);
  if (p.hidden) bad(`hides ${p.hidden} parts until JavaScript runs`);

  if (p.brokenSchema) bad("has schema that does not parse");
  const types = p.schema.flatMap((n) => n["@type"]);
  for (const t of ["Person", "WebSite", ...(p.address === "/" ? [] : ["BreadcrumbList"])]) if (!types.includes(t)) bad(`has no ${t} schema`);
  if (/"(aggregateRating|review|reviewRating)":/.test(JSON.stringify(p.schema))) bad("claims reviews or a rating in its schema");
  for (const n of p.schema) {
    if (["Product", "Service", "Course"].includes(n["@type"])) {
      const offers = [n.offers ?? []].flat();
      if (!n.name || !offers.length || offers.some((o) => typeof o.price !== "number" || !o.priceCurrency)) bad(`its ${n["@type"]} schema has no name or price`);
      if (n["@type"] !== "Course" && offers.some((o) => !/schema\.org\/(InStock|OutOfStock)$/.test(o.availability ?? ""))) bad(`its ${n["@type"]} schema does not say if it can be bought`);
      const usd = offers.find((o) => o.priceCurrency === "USD" && o.price > 0);
      if (usd && !p.text.includes(`$${usd.price}`)) bad(`its schema says $${usd.price} and the page does not`);
    }
    if (n["@type"] === "BlogPosting" && !(n.headline && n.datePublished && n.author)) bad("its BlogPosting schema has no headline, date or author");
  }
  const asked = p.schema.filter((n) => n["@type"] === "FAQPage").flatMap((n) => n.mainEntity.map((q) => q.name));
  if (asked.join("|") !== p.questions.join("|")) bad("its FAQPage schema and the questions on the page differ");
  if (p.address === NO_PITCH && (/\$\d/.test(p.text) || p.links.some((h) => SELLS.test(h)))) bad("sells something");
  // Its checkout frame gets the visit's ad tags from the browser, so it may only be made there, after Continue.
  if (p.address === NO_PITCH && p.frames) bad("has the checkout frame in the built file, where the visitor's ad tags are not known");
  // One Chat is free since 28 December 2026 and its film was stopped: no page may price the one or promise the other.
  if (p.oneChatLabels.some((label) => /\$\d|₹|Rs\s*[\d,]+/i.test(label))) bad("prices the free starter in a shared link");
  if (!fromAdmin(p.address) && /One Chat film|film (is|of one day|of one real day)/i.test(`${p.text} ${p.description}`)) bad("promises the One Chat film");
  if (p.address === "/one-chat") {
    if (!p.text.includes("Get the folder free")) bad("has no free folder CTA");
    if (/\$\d|₹|refund|film/i.test(p.text) || /\$\d/.test(p.title)) bad("still describes a paid folder or film");
    if (p.links.some((h) => /^\/buy\//.test(h))) bad("links to a checkout");
    if (!p.links.some((h) => /^https:\/\/(www\.)?upnrunning\.in\/sight(?:[?#]|$)/.test(h))) bad("has no SIGHT link");
  }
  return out;
}

const filesIn = (dir, at = "") =>
  readdirSync(path.join(dir, at), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? filesIn(dir, `${at}/${e.name}`) : [`${at}/${e.name}`]));

/** Every fault in a built site; none means it can ship. `notes` are for whoever wrote the post or the review. */
export function auditSite(dist) {
  const out = [];
  const notes = [];
  const say = (address, what) => (fromAdmin(address) ? notes : out).push(`${address}: ${what}`);
  const read = (f) => readFileSync(path.join(dist, f), "utf8");
  const files = new Set(filesIn(dist));
  const pages = new Map();
  for (const f of files) {
    if (!f.endsWith("/index.html")) continue;
    const address = f.replace(/\/index\.html$/, "") || "/";
    pages.set(address, readPage(read(f), address));
  }
  const redirects = existsSync(path.join(dist, "_redirects")) ? read("_redirects").trim().split("\n").map((l) => new RegExp(`^${l.split(" ")[0].replace(/:[a-z]+/g, "[^/]+")}$`)) : [];
  const forwards = (at) => redirects.some((r) => r.test(at));

  // A review under its older name link names the review itself as the real page: it is a copy, and needs no more than that.
  const isCopy = (p) => {
    const real = p.canonical !== ORIGIN + p.address && pages.get(p.canonical.slice(ORIGIN.length));
    return p.address.startsWith("/reviews/") && !!real && real.h1[0] === p.h1[0];
  };
  const open = [...pages.values()].filter((p) => !p.noindex && !isCopy(p));
  for (const p of open) {
    out.push(...pageFaults(p));
    (fromAdmin(p.address) ? notes : out).push(...wordFaults(p));
  }

  for (const what of ["title", "description"]) {
    const seen = new Map();
    for (const p of open) seen.set(p[what], [...(seen.get(p[what]) ?? []), p.address]);
    for (const on of seen.values()) if (on.length > 1) (on.some(fromAdmin) ? notes : out).push(`${on.join(", ")}: the same ${what}`);
  }

  const linked = new Set();
  for (const p of pages.values()) {
    for (const href of p.links) {
      const to = new URL(href, ORIGIN + p.address);
      if (to.origin !== ORIGIN) continue;
      const at = to.pathname;
      if (forwards(at)) say(p.address, `links to ${at}, which only forwards`);
      else if (!pages.has(at) && !files.has(at)) say(p.address, `links to ${at}, which does not exist`);
      else if (to.hash && !pages.get(at)?.ids.has(decodeURIComponent(to.hash.slice(1)))) say(p.address, `links to ${at}${to.hash}, and that part does not exist`);
      if (at !== p.address && !p.noindex) linked.add(at);
    }
    for (const src of p.files) if (src.startsWith("/") && !files.has(src)) say(p.address, `uses ${src}, which does not exist`);
    if (p.share.image.startsWith(ORIGIN) && !files.has(p.share.image.slice(ORIGIN.length))) out.push(`${p.address}: its share picture does not exist`);
  }
  for (const p of open) if (!linked.has(p.address)) out.push(`${p.address}: no other page links to it`);

  const sitemap = files.has("/sitemap.xml") ? [...read("sitemap.xml").matchAll(/<loc>([^<]+)/g)].map((m) => m[1].slice(ORIGIN.length)) : [];
  for (const p of open) if (!sitemap.includes(p.address)) out.push(`${p.address}: not in the sitemap`);
  for (const at of sitemap) {
    if (forwards(at)) out.push(`the sitemap lists ${at}, which only forwards`);
    else if (!open.some((p) => p.address === at)) out.push(`the sitemap lists ${at}, which is not a page for search`);
  }
  if (!files.has("/404.html") || !readPage(read("404.html"), "/404").noindex) out.push("404.html is missing or open to search");
  return { faults: out, notes, pages: open.length };
}

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import worker, { ROUTES } from "../../cloudflare/worker.js";
import vercel from "../../vercel.json";

/** Cloudflare serves the site and Vercel is the way back, so both must serve the same thing (docs/hosting.md). */
const apiFiles = (dir = "api"): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? apiFiles(`${dir}/${e.name}`) : [`/${dir}/${e.name.replace(/\.js$/, "")}`]));

const headerRules = () =>
  Object.fromEntries(
    readFileSync("public/_headers", "utf8").trim().split(/\n\n+/).map((block) => {
      const [path, ...lines] = block.split("\n");
      return [path, Object.fromEntries(lines.map((l) => [l.trim().split(": ")[0], l.trim().split(": ").slice(1).join(": ")]))];
    }),
  );

afterEach(() => vi.unstubAllEnvs());

describe("Cloudflare serves what Vercel serves", () => {
  it("every api function", () => {
    expect(Object.keys(ROUTES).sort()).toEqual(apiFiles().sort());
  });

  it("the same headers and redirects", () => {
    // Vercel's "/(media|fonts)/(.*)" is one line per folder on Cloudflare.
    const folders = (source: string) => source.match(/^\/\(([a-z|]+)\)\/\(\.\*\)$/)?.[1].split("|").map((dir) => `/${dir}/*`) ?? [source.replace("(.*)", "*")];
    const wanted = vercel.headers.flatMap(({ source, headers }) => folders(source).map((path) => [path, Object.fromEntries(headers.map((h) => [h.key, h.value]))]));
    // Vercel sends this one on its own, so vercel.json does not name it. Without it here the move would drop it.
    const always = {
      "/*": { "Strict-Transport-Security": "max-age=63072000" },
      // The test shop is Cloudflare only, and stays out of search.
      "https://soa.upnrunning0.workers.dev/*": { "X-Robots-Tag": "noindex" },
    };
    expect(headerRules()).toEqual({ ...always, ...Object.fromEntries(wanted) });
    expect(readFileSync("public/_redirects", "utf8").trim().split("\n")).toEqual(vercel.redirects.map((r) => `${r.source} ${r.destination} 301`));
  });

  it("the same answer to an address that does not exist: 404.html, as a 404", () => {
    const settings = readFileSync("wrangler.jsonc", "utf8");
    expect(settings).toContain('"not_found_handling": "404-page"');
    expect(settings).toContain('"html_handling": "drop-trailing-slash"');
    expect({ rewrites: "rewrites" in vercel, trailingSlash: vercel.trailingSlash }).toEqual({ rewrites: false, trailingSlash: false });
  });

  it("one lock file, so neither host installs from a stale one", () => {
    expect(existsSync("package-lock.json")).toBe(true);
    expect(["bun.lockb", "bun.lock", "yarn.lock", "pnpm-lock.yaml"].filter((f) => existsSync(f))).toEqual([]);
  });
});

describe("the Worker", () => {
  const ask = (path: string, country?: string, headers: Record<string, string> = {}, method = "GET") =>
    worker.fetch(Object.assign(new Request(`https://www.sightofanshul.com${path}`, { method, headers }), { cf: { country } }));

  it("takes the country from Cloudflare, never from the visitor", async () => {
    expect(await (await ask("/api/region", "IN")).json()).toEqual({ country: "IN" });
    expect(await (await ask("/api/region", "US", { "x-vercel-ip-country": "IN" })).json()).toEqual({ country: "US" });
    expect(await (await ask("/api/region", undefined, { "x-vercel-ip-country": "IN" })).json()).toEqual({ country: null });
    expect((await (await ask("/api/pay/offers?currency=INR", "US")).json()).currency).toBe("USD");
  });

  it("answers 404 and 405 instead of a page", async () => {
    expect((await ask("/api/nope")).status).toBe(404);
    expect((await ask("/api/constructor")).status).toBe(404);
    expect((await ask("/api/pay/order")).status).toBe(405);
  });
});

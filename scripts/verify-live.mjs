#!/usr/bin/env node
/**
 * After a deploy: does the live site give every page whole to somebody who runs no JavaScript?
 *   node scripts/verify-live.mjs                  the live site
 *   node scripts/verify-live.mjs https://...      another copy of it (a preview, the Worker's own address)
 */
import { readdirSync, readFileSync } from "node:fs";
import { ORIGIN, pageFaults, readPage, wordFaults } from "./audit-pages.mjs";

const at = (process.argv[2] ?? ORIGIN).replace(/\/$/, "");
const get = (p) => fetch(at + p, { redirect: "manual", signal: AbortSignal.timeout(20_000), headers: { "user-agent": "Mozilla/5.0 (compatible; site-check)" } });
const faults = [];

const each = async (list, check) => {
  const queue = [...list];
  const worker = async () => {
    while (queue.length) await check(queue.shift());
  };
  await Promise.all(Array.from({ length: 6 }, worker));
};

const map = await get("/sitemap.xml");
const paths = [...(await map.text()).matchAll(/<loc>([^<]+)/g)].map((m) => m[1].slice(ORIGIN.length));
if (map.status !== 200 || !/xml/.test(map.headers.get("content-type") ?? "") || !paths.length) faults.push("/sitemap.xml is not a sitemap");

await each(paths, async (p) => {
  const res = await get(p);
  if (res.status !== 200) return faults.push(`${p}: answers ${res.status}`);
  const page = readPage(await res.text(), p);
  faults.push(...pageFaults(page), ...wordFaults(page));
});
await each(["/no-such-page", "/blog/no-such-post", "/reviews/no-such-review"], async (p) => {
  const { status } = await get(p);
  if (status !== 404) faults.push(`${p}: answers ${status}, not 404`);
});
await each(["/order", "/admin", "/admin/login", "/buy/ai-product", "/unsubscribe", "/robots.txt", "/llms.txt", "/api/region"], async (p) => {
  const { status } = await get(p);
  if (status !== 200) faults.push(`${p}: answers ${status}`);
});
await each(readFileSync("public/_redirects", "utf8").trim().split("\n").map((l) => l.split(" ")), async ([from, to]) => {
  const res = await get(from.replace(/:[a-z]+/, "anything"));
  const where = new URL(res.headers.get("location") ?? "/", at);
  if (![301, 308].includes(res.status) || where.pathname + where.hash !== to) faults.push(`${from}: answers ${res.status} to ${where.pathname}${where.hash}, not ${to}`);
});

// Safari plays a video only from a server that can send a part of it.
await each(readdirSync("public/media").filter((f) => f.endsWith(".mp4")), async (f) => {
  const res = await fetch(`${at}/media/${f}`, { headers: { range: "bytes=2-5" }, signal: AbortSignal.timeout(20_000) });
  const size = (await res.arrayBuffer()).byteLength;
  if (res.status !== 206 || size !== 4) faults.push(`/media/${f}: answers ${res.status} with ${size} bytes to a request for 4`);
});

console.log(faults.length ? `${faults.length} faults on ${at}:\n${faults.join("\n")}` : `${paths.length} pages on ${at}, whole without JavaScript`);
process.exit(faults.length ? 1 : 0);

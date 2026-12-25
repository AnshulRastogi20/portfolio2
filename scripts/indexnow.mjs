#!/usr/bin/env node
/**
 * Tells Bing (which ChatGPT search and Copilot read), Yandex and others that pages changed. Run it after a deploy is live, never before.
 *   node scripts/indexnow.mjs --all                      every page in the live sitemap (once, after a change to all of them)
 *   node scripts/indexnow.mjs /about /blog/some-post     the pages that changed
 * The name of the file is public on purpose: the engines read it to see that the sender owns the site.
 */
const PROOF = "5f0c9b7e2d1a4c38b6e94f7a0d23c815";
const HOST = "www.sightofanshul.com";

const args = process.argv.slice(2);
if (!args.length) {
  console.error("Which pages? --all, or their paths.");
  process.exit(1);
}
const text = async (p) => {
  const res = await fetch(`https://${HOST}${p}`);
  if (!res.ok) throw new Error(`${p} answers ${res.status}`);
  return res.text();
};
if ((await text(`/${PROOF}.txt`)).trim() !== PROOF) throw new Error("The proof file is not live yet. Deploy first.");
const listed = [...(await text("/sitemap.xml")).matchAll(/<loc>([^<]+)/g)].map((m) => m[1]);
const urlList = args[0] === "--all" ? listed : args.map((p) => `https://${HOST}${p}`);
const unknown = urlList.filter((u) => !listed.includes(u));
if (unknown.length) throw new Error(`Not in the sitemap: ${unknown.join(", ")}`);

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: PROOF, keyLocation: `https://${HOST}/${PROOF}.txt`, urlList }),
});
console.log(`IndexNow answers ${res.status} for ${urlList.length} pages`);
if (![200, 202].includes(res.status)) process.exit(1);

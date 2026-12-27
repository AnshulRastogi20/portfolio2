import * as region from "../api/region.js";
import * as access from "../api/pay/access.js";
import * as download from "../api/pay/download.js";
import * as health from "../api/pay/health.js";
import * as offers from "../api/pay/offers.js";
import * as order from "../api/pay/order.js";
import * as testRefund from "../api/pay/test-refund.js";
import * as upgrade from "../api/pay/upgrade.js";
import * as verify from "../api/pay/verify.js";
import * as unsubscribe from "../api/unsubscribe.js";

/**
 * The site on Cloudflare (wrangler.jsonc). Pages and files are served as static assets without coming here; this only runs for the
 * site's videos (below) and for /api/*, with the same functions Vercel runs from the api folder. A new file in api needs a line below (tested in cloudflare.test.ts).
 */
export const ROUTES = {
  "/api/region": region,
  "/api/pay/access": access,
  "/api/pay/download": download,
  "/api/pay/health": health,
  "/api/pay/offers": offers,
  "/api/pay/order": order,
  "/api/pay/test-refund": testRefund,
  "/api/pay/upgrade": upgrade,
  "/api/pay/verify": verify,
  "/api/unsubscribe": unsubscribe,
};

/**
 * The functions read the visitor's country and address from the names Vercel uses. Here Cloudflare knows them, so they are set from its
 * own values, and whatever a visitor sent under those names is dropped.
 */
function asSeenByCloudflare(request) {
  const headers = new Headers(request.headers);
  for (const [name, value] of [
    ["x-vercel-ip-country", request.cf?.country],
    ["x-forwarded-for", request.headers.get("cf-connecting-ip")],
    ["x-forwarded-host", null],
  ]) {
    if (value) headers.set(name, value);
    else headers.delete(name);
  }
  return new Request(request, { headers });
}

const VIDEO = /^\/media\/[^/]+\.mp4$/;

/**
 * A video, whole or the part that was asked for. Cloudflare's static assets always send the whole file, and Safari does not play a video
 * from a server that cannot send parts; elsewhere the seek bar jumps back to the start. Several parts at once get the whole file, as the
 * standard allows. The files are a few MB, so a part is cut from memory.
 */
async function video(request, assets) {
  const asked = new Headers(request.headers);
  asked.delete("range");
  asked.delete("if-range");
  const whole = await assets.fetch(new Request(request.url, { method: request.method, headers: asked }));
  if (whole.status !== 200) return whole;
  const headers = new Headers(whole.headers);
  headers.set("accept-ranges", "bytes");
  const range = request.method === "GET" && request.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  const version = request.headers.get("if-range");
  if (!range || (!range[1] && !range[2]) || (version && version !== headers.get("etag"))) return new Response(whole.body, { headers });

  const file = await whole.arrayBuffer();
  const size = file.byteLength;
  // "bytes=-500" is the last 500 bytes.
  const from = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const to = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  headers.delete("content-length");
  if (from > to) {
    headers.set("content-range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set("content-range", `bytes ${from}-${to}/${size}`);
  headers.set("content-length", String(to - from + 1));
  return new Response(file.slice(from, to + 1), { status: 206, headers });
}

export default {
  async fetch(request, bindings) {
    const path = new URL(request.url).pathname.replace(/\/$/, "");
    if (VIDEO.test(path) && ["GET", "HEAD"].includes(request.method)) return video(request, bindings.ASSETS);
    const route = Object.prototype.hasOwnProperty.call(ROUTES, path) ? ROUTES[path] : null;
    if (!route) return Response.json({ error: "not found" }, { status: 404 });
    const handler = route[request.method];
    if (!handler) return Response.json({ error: "method not allowed" }, { status: 405 });
    return handler(asSeenByCloudflare(request));
  },
};

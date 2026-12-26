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
 * The site on Cloudflare (wrangler.jsonc). Pages and files are served as static assets without coming here; this only runs for /api/*, with
 * the same functions Vercel runs from the api folder. A new file in api needs a line below (tested in cloudflare.test.ts).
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

export default {
  async fetch(request) {
    const path = new URL(request.url).pathname.replace(/\/$/, "");
    const route = Object.prototype.hasOwnProperty.call(ROUTES, path) ? ROUTES[path] : null;
    if (!route) return Response.json({ error: "not found" }, { status: 404 });
    const handler = route[request.method];
    if (!handler) return Response.json({ error: "method not allowed" }, { status: 405 });
    return handler(asSeenByCloudflare(request));
  },
};

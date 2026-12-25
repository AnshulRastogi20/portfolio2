/**
 * The visitor's country, from the host's own header (on Cloudflare, cloudflare/worker.js sets it), so the site knows whether it must ask before tracking (src/tracking/consent.ts).
 * Nothing is stored, and the answer is never cached: it is different for every visitor.
 */
export function GET(request) {
  const raw = request.headers.get("x-vercel-ip-country") ?? "";
  const country = /^[A-Za-z]{2}$/.test(raw) ? raw.toUpperCase() : null;
  return Response.json({ country }, { headers: { "Cache-Control": "no-store" } });
}

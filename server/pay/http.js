/** Answers about money are never cached. */
export const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

/** The address the visitor used. On Cloudflare the Worker drops an x-forwarded-host that a visitor sends; Vercel sets its own. */
const hostOf = (request) => (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host).toLowerCase();

const LIVE_HOSTS = ["www.sightofanshul.com", "sightofanshul.com"];
/** Real money is taken here and nowhere else. Every other address of the same build (workers.dev, a preview) is the test shop. */
export const onLiveSite = (request) => LIVE_HOSTS.includes(hostOf(request));

/** These routes serve this site's own pages, never another site's. */
export function sameOrigin(request) {
  try {
    return new URL(request.headers.get("origin") ?? "").host === hostOf(request);
  } catch {
    return false;
  }
}

/** The JSON object that was sent, or the answer to refuse it with. */
export async function readBody(request, max) {
  const raw = await request.text();
  if (raw.length > max) return { refuse: json({ error: "too large" }, 413) };
  try {
    const body = JSON.parse(raw);
    if (body && typeof body === "object" && !Array.isArray(body)) return { body };
  } catch {
    // Refused below.
  }
  return { refuse: json({ error: "invalid json" }, 400) };
}

export const text = (v, max) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
export const why = (error) => (error instanceof Error ? error.message : "unknown");

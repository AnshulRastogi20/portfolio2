/** Answers about money are never cached. */
export const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

/** These routes serve this site's own pages, never another site's. */
export function sameOrigin(request) {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
  try {
    return new URL(request.headers.get("origin") ?? "").host === host;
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

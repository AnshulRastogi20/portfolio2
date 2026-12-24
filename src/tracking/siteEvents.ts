/**
 * The site's own analytics: rows in `site_events` in its own Supabase. Sent in batches, and with `keepalive`, so the click that leaves the
 * page is still counted. A failure is dropped in silence: counting must never get in a visitor's way.
 */
export interface SiteEvent {
  id: string;
  event: string;
  visit_id: string | null;
  path: string;
  referrer: string | null;
  utm: Record<string, string>;
  props: Record<string, string | number>;
}

const WAIT_MS = 2000;
const MAX_BATCH = 20;

let queue: SiteEvent[] = [];
let timer: ReturnType<typeof setTimeout> | undefined;

export function flushSiteEvents() {
  clearTimeout(timer);
  timer = undefined;
  if (queue.length === 0) return;
  const rows = queue;
  queue = [];
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  try {
    void fetch(`${import.meta.env.VITE_SUPABASE_URL}/rest/v1/site_events`, {
      method: "POST",
      keepalive: true,
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(rows),
    }).catch(() => undefined);
  } catch {
    // Nothing to do.
  }
}

export function queueSiteEvent(row: SiteEvent) {
  queue.push(row);
  if (queue.length >= MAX_BATCH) flushSiteEvents();
  else timer ??= setTimeout(flushSiteEvents, WAIT_MS);
}

/** Decline: what has not left yet never does. */
export function dropSiteEvents() {
  clearTimeout(timer);
  timer = undefined;
  queue = [];
}

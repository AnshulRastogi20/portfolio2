/**
 * What the tracking module needs to know about this site. Everything here is public: a pixel id is in the page source of every site that
 * has one. The Conversions API token is a secret and never belongs in this repo.
 */

/** The Meta dataset "SightOfAnshul" (read from Meta on 24 Dec 2026). VITE_META_PIXEL_ID overrides it; set it empty to switch Meta off. */
const DEFAULT_PIXEL_ID = "1824206505534137";

/** Digits only, or "" - and "" means the site works and sends nothing to Meta. */
export const cleanPixelId = (raw: string | undefined): string => (raw && /^\d{5,20}$/.test(raw.trim()) ? raw.trim() : "");

/**
 * The test shop (docs/checkout.md): the live build at its workers.dev address. It is counted so a test order can be followed from its first
 * page, but every row says `test`, and Meta's pixel never loads there.
 */
const TEST_HOST = "soa.upnrunning0.workers.dev";
export const isTestHost = (hostname: string): boolean => hostname === TEST_HOST;
export const onTestHost = (): boolean => typeof window !== "undefined" && isTestHost(window.location.hostname);

export const PIXEL_ID = onTestHost() ? "" : cleanPixelId(import.meta.env.VITE_META_PIXEL_ID ?? DEFAULT_PIXEL_ID);

/** Only the real site and the test shop are counted: never localhost, never a preview. VITE_TRACK_HOSTS (comma separated) replaces the list for a test build. */
const LIVE_HOSTS = (
  import.meta.env.VITE_TRACK_HOSTS ?? "sightofanshul.com,www.sightofanshul.com,anshulrastogi.com,www.anshulrastogi.com"
).split(",");
export const isCounted = (hostname: string): boolean => LIVE_HOSTS.includes(hostname) || isTestHost(hostname);

/**
 * The owner's dashboard; a buyer's own order, whose address opens paid files; and the unsubscribe page, whose address ends that person's
 * emails. No tracker may ever see these. The one count made on an order page holds nothing of its address: trackOrderPage in track.ts.
 */
export const isPrivatePath = (path: string): boolean => /^\/(admin|order|unsubscribe)(\/|$)/.test(path);

/**
 * Routes that only forward to another page. They are not a page view: the page they land on is. Add a route here when it becomes a
 * client-side redirect.
 */
export const isRedirectPath = (path: string): boolean => /^\/(uses|shop|resume\.pdf)(\/|$)/.test(path) || /^\/courses\/[^/]+/.test(path);

/** "/about/" and "/about" are one page. */
export const cleanPath = (path: string): string => path.replace(/\/+$/, "") || "/";

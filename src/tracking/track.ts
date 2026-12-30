import { PIXEL_ID, cleanPath, isPrivatePath, onTestHost } from "./config";
import { keptTags, persistLanding, withAdTags } from "./attribution";
import { sendPixel, startPixel, stopPixel, type MetaEvent } from "./pixel";
import { dropSiteEvents, queueSiteEvent } from "./siteEvents";

/**
 * One moment, one event, one id. Every event goes to the site's own analytics; only page views, product views and checkout openings also
 * go to Meta, with the same id.
 *
 * There is no Purchase here on purpose. A sale is reported by the server, from the verified payment (docs/tracking/server-purchase.md).
 */
export interface TrackedProduct {
  id: string;
  name: string;
  /** In US dollars. */
  price: number;
}

let on = false;
/** The visitor's yes on its own, without the pixel: all that a buyer's order page may use (trackOrderPage). */
let allowed = false;
let listeners: Array<() => void> = [];
const checkoutsOpened = new Set<string>();

export const trackingOn = () => on;

/** Runs `fn` as soon as tracking is allowed: now, or when the visitor's country or Accept allows it. */
export function whenTracking(fn: () => void): () => void {
  if (on) {
    fn();
    return () => undefined;
  }
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((l) => l !== fn);
  };
}

/** `first` runs before anything that was waiting, so the page view always leads. */
export function startTracking(first: () => void) {
  if (on) return;
  on = true;
  allowed = true;
  persistLanding();
  if (PIXEL_ID) startPixel(PIXEL_ID);
  first();
  const waiting = listeners;
  listeners = [];
  waiting.forEach((fn) => fn());
}

/** Counting is allowed, but nothing starts: for a page opened directly on a private address. */
export const allowCounting = () => {
  allowed = true;
};

export function stopTracking() {
  if (!allowed) return;
  on = false;
  allowed = false;
  stopPixel();
  dropSiteEvents();
}

export const newId = (): string =>
  typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (+c ^ ((Math.random() * 16) >> (+c / 4))).toString(16));

let memoryVisit: string | null = null;
/** Random, gone when the tab closes. Joined to nothing but an order the visitor makes (order_made in lib/checkout.ts). */
function visitId(): string {
  try {
    const kept = sessionStorage.getItem("soa.visit");
    if (kept) return kept;
    const made = newId();
    sessionStorage.setItem("soa.visit", made);
    return made;
  } catch {
    return (memoryVisit ??= newId());
  }
}

const EMAIL = /[^\s@/?&=#]+(@|%40)[^\s@/?&=#]+/i;
const EMAILS = new RegExp(EMAIL, "gi");
/** Email addresses never leave in a label or a link, whatever a page happens to print. */
export const scrub = (text: string): string => text.replace(EMAILS, "[email]").replace(/\s+/g, " ").trim().slice(0, 120);

function referrer(): string | null {
  try {
    const url = new URL(document.referrer);
    return scrub(url.origin + url.pathname);
  } catch {
    return null;
  }
}

function campaign(): Record<string, string> {
  const { fbclid, gclid, ...named } = keptTags();
  return named as Record<string, string>;
}

type Props = Record<string, string | number>;
const marked = (props: Props): Props => (onTestHost() ? { ...props, test: 1 } : props);

/** True when it was counted. */
export function track(event: string, props: Props = {}, meta?: { event: MetaEvent; params?: Record<string, unknown> }): boolean {
  const { pathname, search, hash } = window.location;
  if (!on || isPrivatePath(pathname)) return false;
  const id = newId();
  // Meta's script sends the whole address with every event, so an address that holds an email is not reported to it.
  if (meta && PIXEL_ID && !EMAIL.test(search + hash)) sendPixel(meta.event, meta.params ?? {}, id);
  queueSiteEvent({ id, event, visit_id: visitId(), path: scrub(pathname), referrer: referrer(), utm: campaign(), props: marked(props) });
  return true;
}

/**
 * The only two things counted on a buyer's order page: the SIGHT film and the click to the free call. Site analytics only, and never the
 * page's address, which opens the files. The page itself stays private (config.ts): no page view, and Meta's pixel does not start there.
 */
export function trackOrderPage(event: string, props: Props): boolean {
  if (!allowed || cleanPath(window.location.pathname) !== "/order") return false;
  queueSiteEvent({ id: newId(), event, visit_id: visitId(), path: "/order", referrer: null, utm: campaign(), props: marked(props) });
  return true;
}

const productParams = (p: TrackedProduct) => ({
  content_ids: [p.id],
  content_name: p.name,
  content_type: "product",
  value: p.price,
  currency: "USD",
});

/** A form was saved: call it on success, never on the attempt. Which form, never what was typed. */
export const trackForm = (name: string) => track("form_submit", { label: scrub(name) });

/** The address for a checkout shown inside a page (an iframe), which no click can tag. Read it once: a changed address reloads the frame. */
export const checkoutAddress = (href: string): string => withAdTags(href, on);

export const trackPageView = () => track("page_view", {}, { event: "PageView" });

export const trackProductView = (p: TrackedProduct) =>
  track("product_view", { product: p.id, value: p.price }, { event: "ViewContent", params: productParams(p) });

/** Once per product per page load: opening the same checkout twice is still one intent to buy. */
export function trackCheckoutOpened(p: TrackedProduct, place: string) {
  if (!on || checkoutsOpened.has(p.id)) return;
  checkoutsOpened.add(p.id);
  track("checkout_opened", { product: p.id, value: p.price, place }, { event: "InitiateCheckout", params: { ...productParams(p), num_items: 1 } });
}

/** The visitor applied a discount on the payment page. Site analytics only, once per page: `order_made` says whether it was still on when paying. */
export const trackDiscount = (product: string, discount: string) => track("discount_applied", { product, discount });

/**
 * Play, 25, 50, 75 percent and the end of a <video>, once each. Returns the clean-up. Site analytics only.
 * The "buyer film" is the one on the order page, where only trackOrderPage may count.
 * A step counts the different seconds really played: jumping ahead reaches none, and playing one part twice counts it once.
 */
export function trackFilm(video: HTMLVideoElement, film: string, product?: string): () => void {
  const count = film === "buyer film" ? trackOrderPage : track;
  const done = new Set<string>();
  const played = new Set<number>();
  let last = video.currentTime;
  const once = (event: string) => {
    // A silent loop playing by itself is not somebody watching.
    if (video.loop || done.has(event)) return;
    if (count(event, product ? { film, product } : { film })) done.add(event);
  };
  const share = () => played.size / Math.ceil(video.duration);
  const onPlay = () => once("film_play");
  const onSeek = () => {
    last = video.currentTime;
  };
  const onTime = () => {
    const now = video.currentTime;
    if (video.seeking || now <= last || !video.duration) return onSeek();
    for (let s = Math.floor(last); s < now; s++) played.add(s);
    last = now;
    // Accept can come while the film is already playing.
    once("film_play");
    for (const step of [25, 50, 75]) if (share() >= step / 100) once(`film_${step}`);
  };
  const onEnd = () => {
    onTime();
    if (share() >= 0.95) once("film_complete");
  };
  const heard = [["play", onPlay], ["seeking", onSeek], ["timeupdate", onTime], ["ended", onEnd]] as const;
  heard.forEach(([event, fn]) => video.addEventListener(event, fn));
  return () => heard.forEach(([event, fn]) => video.removeEventListener(event, fn));
}

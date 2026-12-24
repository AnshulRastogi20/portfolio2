/** Starts Meta's pixel script. The only file that touches window.fbq. */
type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  loaded: boolean;
  version: string;
  push: unknown;
  disablePushState?: boolean;
  allowDuplicatePageViews?: boolean;
};
type PixelWindow = Window & { fbq?: Fbq; _fbq?: Fbq };

const win = () => window as unknown as PixelWindow;

export function startPixel(id: string) {
  const w = win();
  if (w.fbq) {
    w.fbq("consent", "grant");
    return;
  }
  const fbq = ((...args: unknown[]) => {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  }) as Fbq;
  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.push = fbq;
  // This site is one page to Meta's script. Left alone, the script sends its own PageView on every route change and drops ours after the
  // first. These two flags, read from fbevents.js on 24 Dec 2026, turn that round: the router sends exactly one per page, with an id.
  // Both must be set before the script loads.
  fbq.disablePushState = true;
  fbq.allowDuplicatePageViews = true;
  w.fbq = fbq;
  w._fbq = fbq;
  // No automatic events: with them on, Meta is told about button clicks and the words on the buttons, the Decline button included.
  fbq("set", "autoConfig", false, id);
  fbq("init", id);
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
}

export function stopPixel() {
  win().fbq?.("consent", "revoke");
}

export type MetaEvent = "PageView" | "ViewContent" | "InitiateCheckout";

export function sendPixel(event: MetaEvent, params: Record<string, unknown>, eventID: string) {
  win().fbq?.("track", event, params, { eventID });
}

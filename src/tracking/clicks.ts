import { PRODUCTS_FOR_SALE } from "@/lib/productsForSale";
import { withAdTags } from "./attribution";
import { isPrivatePath } from "./config";
import { scrub, track, trackCheckoutOpened, trackingOn } from "./track";

/**
 * One listener for every link, button and form on the site, so no page has to remember to report anything.
 *
 *  data-checkout="<product id>"  this opens that product's checkout: counted as checkout_opened instead of a click
 *  data-track="<name>"           the name to file it under, when the visible words are not a good one
 *  data-place="<name>"           the part of the page it sits in (nav, footer, the section's id or main otherwise)
 *  data-no-track                 leave it out
 */
export function placeOf(el: Element): string {
  const named = el.closest<HTMLElement>("[data-place]")?.dataset.place;
  if (named) return named;
  if (el.closest("footer")) return "footer";
  if (el.closest("header, nav")) return "nav";
  return el.closest("section[id]")?.id || "main";
}

const labelOf = (el: HTMLElement): string => scrub(el.dataset.track || el.getAttribute("aria-label") || el.textContent || "") || "unnamed";

/** Where a link goes: a path here, host and path elsewhere, never the query. */
export function targetOf(a: HTMLAnchorElement): string {
  try {
    const url = new URL(a.href);
    if (url.protocol === "mailto:" || url.protocol === "tel:") return url.protocol.slice(0, -1);
    return scrub(url.origin === window.location.origin ? url.pathname + url.hash : url.hostname + url.pathname);
  } catch {
    return "none";
  }
}

function onClick(e: MouseEvent) {
  if (e.type === "auxclick" && e.button !== 1) return;
  const el = (e.target as Element | null)?.closest?.<HTMLElement>("a[href], button, [role=button]");
  if (!el || isPrivatePath(window.location.pathname)) return;
  // Before the browser follows the link, so it leaves with the visit's tags. This runs whatever the tracking choice is; withAdTags holds
  // back the ids when tracking is off.
  if (el instanceof HTMLAnchorElement) {
    const tagged = withAdTags(el.href, trackingOn());
    if (tagged !== el.href) el.href = tagged;
  }
  if (el.closest("[data-no-track]")) return;
  const place = placeOf(el);
  const product = PRODUCTS_FOR_SALE.find((p) => p.id === el.dataset.checkout);
  if (product) trackCheckoutOpened(product, place);
  else if (el instanceof HTMLAnchorElement) track("link_click", { label: labelOf(el), to: targetOf(el), place });
  // A submit button is counted by its form, below.
  else if (!(el instanceof HTMLButtonElement && el.type === "submit" && el.form)) track("button_click", { label: labelOf(el), place });
}

/** That a form was sent, and which one. Never what was typed in it. */
function onSubmit(e: SubmitEvent) {
  const form = e.target as HTMLFormElement;
  if (form.closest("[data-no-track]")) return;
  track("form_submit", { label: scrub(form.dataset.track ?? "form"), place: placeOf(form) });
}

/** Capture phase: a page that stops a click from bubbling is still counted. */
export function listenForClicks(): () => void {
  document.addEventListener("click", onClick, true);
  document.addEventListener("auxclick", onClick, true);
  document.addEventListener("submit", onSubmit, true);
  return () => {
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("auxclick", onClick, true);
    document.removeEventListener("submit", onSubmit, true);
  };
}

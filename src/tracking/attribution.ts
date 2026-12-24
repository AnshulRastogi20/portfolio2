/**
 * Where a visitor came from, kept for the visit and handed on to checkout and to upnrunning.in.
 *
 * The keys are the ones Socioverse's checkout accepts (socioverse: supabase/functions/_shared/hidden-fields.ts). It stores them on the
 * order and its signed planet.order.paid webhook carries them back out, which is how a sale finds its ad.
 */
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const CLICK_KEYS = ["fbclid", "gclid"] as const;
export const TAG_KEYS = [...UTM_KEYS, "ad_id", "adset_id", "campaign_id", ...CLICK_KEYS] as const;
export type Tags = Partial<Record<(typeof TAG_KEYS)[number], string>>;

/** Socioverse cuts every value here. A cut utm is still useful; a cut click id is a wrong one, so those are left out instead. */
const MAX = 200;
const isClickKey = (key: string) => (CLICK_KEYS as readonly string[]).includes(key);

const KEY_TAGS = "soa.tags";
const KEY_FBC = "soa.fbc";

const read = (key: string): string | null => {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // Blocked storage: the visit keeps nothing.
  }
};

export function pickTags(search: string): Tags {
  const params = new URLSearchParams(search);
  const out: Tags = {};
  for (const key of TAG_KEYS) {
    const value = params.get(key)?.trim();
    if (value && !(isClickKey(key) && value.length > MAX)) out[key] = value.slice(0, MAX);
  }
  return out;
}

/** Called once per page load. A landing with tags replaces the kept ones (the latest ad click wins); one without keeps them. */
export function captureLanding(search: string, now = Date.now()) {
  const fresh = pickTags(search);
  if (Object.keys(fresh).length === 0) return;
  write(KEY_TAGS, JSON.stringify(fresh));
  // Meta wants the time of the click in fbc, which is now, not the later moment of checkout.
  write(KEY_FBC, fresh.fbclid ? `fb.1.${now}.${fresh.fbclid}` : "");
}

export function keptTags(): Tags {
  try {
    return pickTags(new URLSearchParams(JSON.parse(read(KEY_TAGS) ?? "{}")).toString());
  } catch {
    return {};
  }
}

const cookie = (name: string): string | null => {
  const hit = document.cookie.split("; ").find((c) => c.startsWith(`${name}=`));
  return hit?.slice(name.length + 1) || null;
};

/** Meta's browser id, and the click id: the pixel's own cookie when it is for this click, else the one built at landing. */
export function browserIds(): { fbp: string | null; fbc: string | null } {
  const { fbclid } = keptTags();
  const own = cookie("_fbc");
  return { fbp: cookie("_fbp"), fbc: fbclid && !own?.endsWith(`.${fbclid}`) ? read(KEY_FBC) || null : own };
}

/** The addresses that sell something: the Socioverse store's product pages, and upnrunning.in (SIGHT). */
export function takesTags(url: URL): boolean {
  const host = url.hostname.replace(/^www\./, "");
  if (url.protocol !== "https:") return false;
  return host === "upnrunning.in" || (host === "socioverse.io" && url.pathname.startsWith("/d/"));
}

/**
 * The same address carrying the visit's tags. `withIds` says whether tracking is on: when the visitor declined, or has not answered where
 * the law asks first, the click and browser ids stay behind and only the campaign names go. So an order that arrives with fbp, fbc or
 * fbclid is one whose visitor allowed Meta to hear about it.
 */
export function withAdTags(href: string, withIds: boolean): string {
  let url: URL;
  try {
    url = new URL(href, window.location.origin);
  } catch {
    return href;
  }
  if (!takesTags(url)) return href;
  const tags = keptTags();
  if (UTM_KEYS.some((k) => tags[k])) {
    // The visit's own campaign, whole: never half of it mixed with half of the link's.
    for (const k of UTM_KEYS) url.searchParams.delete(k);
  } else if (!url.searchParams.has("utm_source")) {
    url.searchParams.set("utm_source", "sightofanshul");
    url.searchParams.set("utm_medium", "website");
  }
  // Ids from an earlier click never travel with a later "no".
  for (const key of ["fbclid", "gclid", "fbp", "fbc"]) url.searchParams.delete(key);
  for (const [key, value] of Object.entries(tags)) if (withIds || !isClickKey(key)) url.searchParams.set(key, value);
  if (withIds) {
    for (const [key, value] of Object.entries(browserIds())) if (value && value.length <= MAX) url.searchParams.set(key, value);
  }
  return url.toString();
}

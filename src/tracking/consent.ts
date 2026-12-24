/**
 * Whether tracking may run. The same rules as upnrunning.in (owner decision D-13):
 *  - ?notrack=1 on any address switches it off on that browser for good. It is for the owner's own devices.
 *  - In the EU, EEA, UK and Switzerland, and when the country is unknown, it waits for Accept.
 *  - Everywhere else it is on until Decline.
 */
export type Choice = "accept" | "decline" | null;
export type Decision = "on" | "off" | "ask";

export const NOTRACK_KEY = "soa.notrack";
export const CHOICE_KEY = "soa.consent";

/** Includes the EU territories with their own country code, Gibraltar and the Crown dependencies. */
export const ACCEPT_FIRST: ReadonlySet<string> = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO",
  "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
  "GF", "GP", "MQ", "RE", "YT", "MF", "AX", "GI", "JE", "GG", "IM",
]);

export function decide(p: { notrack: boolean; country: string | null; choice: Choice }): Decision {
  if (p.notrack || p.choice === "decline") return "off";
  if (p.choice === "accept") return "on";
  if (!p.country) return "ask";
  return ACCEPT_FIRST.has(p.country) ? "ask" : "on";
}

/** Reads (and, for ?notrack=1, saves) this browser's setting. Blocked storage reads as no earlier choice. */
export function readNotrack(search: string): boolean {
  const asked = new URLSearchParams(search).get("notrack") === "1";
  try {
    if (asked) localStorage.setItem(NOTRACK_KEY, "1");
    return asked || localStorage.getItem(NOTRACK_KEY) === "1";
  } catch {
    return asked;
  }
}

export function readChoice(): Choice {
  try {
    const raw = localStorage.getItem(CHOICE_KEY);
    return raw === "accept" || raw === "decline" ? raw : null;
  } catch {
    return null;
  }
}

export function saveChoice(choice: Choice) {
  try {
    if (choice) localStorage.setItem(CHOICE_KEY, choice);
    else localStorage.removeItem(CHOICE_KEY);
  } catch {
    // The choice still holds for this page load.
  }
}

/** True once this browser said no, by Decline or by ?notrack=1. */
export const refused = (): boolean => readNotrack(window.location.search) || readChoice() === "decline";

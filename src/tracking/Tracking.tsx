import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { captureLanding, forgetLanding } from "./attribution";
import { listenForClicks } from "./clicks";
import { cleanPath, isCounted, isPrivatePath, isRedirectPath } from "./config";
import { decide, readChoice, readNotrack, saveChoice, type Choice } from "./consent";
import { ASK_AGAIN } from "./hooks";
import { flushSiteEvents } from "./siteEvents";
import { allowCounting, startTracking, stopTracking, trackPageView, trackingOn } from "./track";

/**
 * The whole of the site's tracking. Rendered once, inside the router and before the routes, so a page's view is counted before anything on
 * the page is. See docs/tracking/README.md.
 */
export const Tracking = () => {
  const path = cleanPath(useLocation().pathname);
  const [live] = useState(() => isCounted(window.location.hostname));
  const [notrack] = useState(() => readNotrack(window.location.search));
  const [choice, setChoice] = useState<Choice>(readChoice);
  // undefined until the answer is in, null when it is not known
  const [country, setCountry] = useState<string | null | undefined>(undefined);
  const counted = useRef<string | null>(null);

  const skipped = isPrivatePath(path) || isRedirectPath(path);
  const unanswered = !notrack && choice === null;
  const decision = !live ? "off" : unanswered && country === undefined ? "wait" : decide({ notrack, country: country ?? null, choice });

  useEffect(() => {
    captureLanding(window.location.search);
    const stopListening = listenForClicks();
    const leaving = () => {
      if (document.visibilityState === "hidden") flushSiteEvents();
    };
    const reopen = () => {
      saveChoice(null);
      setChoice(null);
    };
    document.addEventListener("visibilitychange", leaving);
    window.addEventListener("pagehide", flushSiteEvents);
    window.addEventListener(ASK_AGAIN, reopen);
    return () => {
      stopListening();
      document.removeEventListener("visibilitychange", leaving);
      window.removeEventListener("pagehide", flushSiteEvents);
      window.removeEventListener(ASK_AGAIN, reopen);
    };
  }, []);

  // The country only matters while the visitor has not answered.
  useEffect(() => {
    if (decision !== "wait") return;
    let gone = false;
    const answer = (c: unknown) => {
      if (!gone) setCountry(typeof c === "string" && /^[A-Z]{2}$/.test(c) ? c : null);
    };
    fetch("/api/region", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => answer(j?.country))
      .catch(() => answer(null));
    return () => {
      gone = true;
    };
  }, [decision]);

  useEffect(() => {
    if (decision !== "on") {
      stopTracking();
      // Still waiting for the country is not a no: tags kept earlier in the visit stay.
      if (decision !== "wait") forgetLanding();
      return;
    }
    allowCounting();
    const countPage = () => {
      if (counted.current === path) return;
      counted.current = path;
      trackPageView();
    };
    // Nothing starts on the dashboard or on a page that only forwards; the next real page starts it.
    if (skipped) counted.current = null;
    else if (trackingOn()) countPage();
    else startTracking(countPage);
  }, [decision, path, skipped]);

  if (!live || !unanswered || decision === "wait" || isPrivatePath(path)) return null;

  const pick = (next: "accept" | "decline") => {
    // Off before anything else happens in this click.
    if (next === "decline") stopTracking();
    saveChoice(next);
    setChoice(next);
  };

  return (
    <div
      role="region"
      aria-label="Analytics choice"
      data-no-track
      className="fixed inset-x-3 bottom-3 z-40 flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-elegant sm:left-5 sm:right-auto sm:max-w-md sm:flex-row sm:items-center"
    >
      <p className="text-sm leading-snug text-muted-foreground">
        I use analytics and the Meta pixel to see which pages and ads bring people here.{" "}
        <Link to="/privacy" className="underline underline-offset-2 hover:text-brand">
          What that means
        </Link>
      </p>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => pick("accept")}
          className="h-10 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => pick("decline")}
          className="h-10 rounded-full border border-border px-4 text-sm font-medium text-foreground"
        >
          Decline
        </button>
      </div>
    </div>
  );
};

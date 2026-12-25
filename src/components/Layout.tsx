import { Suspense, useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { canonicalPath, ORIGIN } from "@/lib/pages";
import { REVIEWS } from "@/lib/reviews";

/**
 * Pages that bring their own small header and footer. /workbook is a capture page and part of the free course, which promises no pitch.
 * /unsubscribe must not show a signup form to somebody on the way out.
 */
const BARE_ROUTES = new Set(["/workbook", "/unsubscribe"]);

/** Pages open with a panel that runs up behind the floating navbar. These do not, so they start below it. */
const startsBelowNav = (path: string) => /^\/(admin|buy|order)(\/|$)/.test(path);

/** One canonical address per page, on www, where the site is served. */
const useCanonical = (path: string) => {
  useEffect(() => {
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.append(link);
    }
    link.href = ORIGIN + canonicalPath(path, REVIEWS);
  }, [path]);
};

export const Layout = () => {
  const { pathname, hash } = useLocation();
  useCanonical(pathname);
  const bare = BARE_ROUTES.has(pathname);

  // A new page starts at its top, or at the part the link named. The first one is already on screen and may have been scrolled: leave it.
  const landed = useRef(false);
  useEffect(() => {
    const first = !landed.current;
    landed.current = true;
    // Newer Chrome returns a Promise from scrollTo: never return it from here, React would call it as the cleanup.
    if (!hash) {
      if (first) return;
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    // The page may still be loading its code, so look for the part a few times before giving up.
    let tries = 0;
    const find = () => {
      const target = document.getElementById(hash.slice(1));
      if (target) target.scrollIntoView({ behavior: "instant" });
      else if (tries++ < 40) timer = window.setTimeout(find, 50);
    };
    let timer = window.setTimeout(find, 0);
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col">
      {!bare && <Nav />}
      <main id="main" tabIndex={-1} className={`flex-1 focus:outline-none ${startsBelowNav(pathname) ? "pt-24" : ""}`}>
        <Suspense fallback={<div className="min-h-[70vh]" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      {!bare && !pathname.startsWith("/admin") && <Footer />}
    </div>
  );
};

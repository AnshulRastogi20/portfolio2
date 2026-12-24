import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Nav } from "./Nav";
import { Footer } from "./Footer";

/**
 * Pages that bring their own small header and footer. /workbook is a capture page and part of the free course, which promises no pitch.
 * /unsubscribe must not show a signup form to somebody on the way out.
 */
const BARE_ROUTES = new Set(["/workbook", "/unsubscribe"]);

/** Pages whose opening panel runs up behind the floating navbar. */
const FULL_TOP = new Set(["/", "/one-chat"]);

export const Layout = () => {
  const { pathname, hash } = useLocation();
  const bare = BARE_ROUTES.has(pathname);

  // A new page starts at its top, or at the part the link named.
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col">
      {!bare && <Nav />}
      <main id="main" tabIndex={-1} className={`flex-1 focus:outline-none ${bare || FULL_TOP.has(pathname) ? "" : "pt-24"}`}>
        <Suspense fallback={<div className="min-h-[70vh]" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      {!bare && !pathname.startsWith("/admin") && <Footer />}
    </div>
  );
};

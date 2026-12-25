import { useEffect } from "react";
import { ORIGIN, PAGES, SHARE_IMAGE, type PageMeta } from "./pages";

const setMeta = (selector: string, value: string) => document.head.querySelector(selector)?.setAttribute("content", value);

/** The page's title, description and share details. Known pages need only their path; a post or a review passes its own. */
export function usePage(path: string, own?: PageMeta | null) {
  const { title, description, image } = own ?? PAGES[path] ?? PAGES["/"];
  useEffect(() => {
    document.title = title;
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[property="og:url"]', ORIGIN + path);
    setMeta('meta[property="og:image"]', ORIGIN + (image ?? SHARE_IMAGE));
  }, [path, title, description, image]);
}

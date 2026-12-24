import { useEffect } from "react";
import { SITE } from "./data";

const setMeta = (selector: string, value: string) => document.head.querySelector(selector)?.setAttribute("content", value);

/** The page's title, description and address, for the tab, search engines and shared links. */
export function usePage(path: string, title: string, description: string) {
  useEffect(() => {
    const url = SITE.canonical + path;
    document.title = title;
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[property="og:url"]', url);
    document.head.querySelector('link[rel="canonical"]')?.setAttribute("href", url);
  }, [path, title, description]);
}

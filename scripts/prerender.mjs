import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import react from "@vitejs/plugin-react-swc";
import { JSDOM } from "jsdom";
import { build } from "vite";

const EMPTY = '<div id="root"></div>';

/**
 * Writes every page into its own file, whole: its text, title, description, address, share picture and schema. Runs at the end of
 * `vite build` (vite.config.ts), so both hosts get the same files whatever command they build with. Addresses without a file answer 404.
 */
export async function prerender({ root, out }) {
  const work = path.join(root, "node_modules/.cache/soa-pages");
  await build({
    root,
    configFile: false,
    logLevel: "error",
    plugins: [react()],
    resolve: {
      alias: [
        { find: "@/integrations/supabase/client", replacement: path.join(root, "src/seo/no-database.ts") },
        { find: "@", replacement: path.join(root, "src") },
      ],
    },
    build: { ssr: "src/entry-server.tsx", outDir: work, emptyOutDir: true, minify: false, copyPublicDir: false },
  });
  // The address changes with each build, or Node would answer with the last one.
  const site = await import(`${pathToFileURL(path.join(work, "entry-server.js")).href}?v=${Date.now()}`);
  const template = readFileSync(path.join(out, "index.html"), "utf8");
  if (!template.includes(EMPTY)) throw new Error("dist/index.html has no empty #root to fill");

  const write = (file, text) => {
    mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
    writeFileSync(path.join(out, file), text);
  };
  const fileOf = (route) => (route === "/" ? "index.html" : `${route.slice(1)}/index.html`);

  const page = async (route, meta) => {
    const html = await site.renderPage(route);
    const { document } = new JSDOM(html).window;
    const text = (el) => el.textContent.replace(/\s+/g, " ").trim();
    const questions = [...document.querySelectorAll("[data-faq] > details")].map((d) => ({ q: text(d.querySelector("summary")), a: text(d.querySelector("summary + div")) }));
    return site.headFor(template, route, meta, questions).replace(EMPTY, () => `<div id="root" data-page="${route}">${html}</div>`);
  };

  // The order page is read from its address and the app-only pages need the visitor, so they stay empty until the app runs.
  const { "/order": order, ...pages } = site.pageFiles(site.REVIEWS);
  for (const [route, meta] of Object.entries(pages)) write(fileOf(route), await page(route, meta));
  for (const [route, meta] of Object.entries({ "/order": order, ...site.APP_ONLY })) write(fileOf(route), site.headFor(template, route, meta, []));
  write("404.html", await page("/404", { title: "Page not found | Sight of Anshul", description: "There is no page at this address.", hidden: true }));
  write("sitemap.xml", site.sitemapXml(site.REVIEWS.map((r) => r.id)));
  write("llms.txt", site.llmsTxt());
  rmSync(work, { recursive: true, force: true });
}

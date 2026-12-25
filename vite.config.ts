import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { ORIGIN, pageFiles, sitemapXml, type PageMeta } from "./src/lib/pages";
import { REVIEWS } from "./src/lib/reviews";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** One HTML file per page with its own title, description, address and share picture, and the sitemap. See src/lib/pages.ts. */
function pageHeads(): Plugin {
  const fill = (html: string, route: string, p: PageMeta) => {
    const content = (attr: string, value: string) => {
      const tag = new RegExp(`(<meta\\s+${attr}\\s+content=")[^"]*`);
      if (!tag.test(html)) throw new Error(`index.html has no <meta ${attr}>`);
      html = html.replace(tag, (_, start) => start + esc(value));
    };
    html = html.replace(/<title>[^<]*/, () => `<title>${esc(p.title)}`);
    content('name="description"', p.description);
    content('property="og:title"', p.title);
    content('property="og:description"', p.description);
    content('property="og:url"', ORIGIN + route);
    content('property="og:image"', ORIGIN + (p.image ?? "/og/home-hand.jpg"));
    return html.replace("</head>", `  <link rel="canonical" href="${ORIGIN}${route}" />\n${p.hidden ? '    <meta name="robots" content="noindex" />\n' : ""}  </head>`);
  };
  let out = "dist";
  return {
    name: "page-heads",
    apply: "build",
    configResolved: (c) => {
      out = path.resolve(c.root, c.build.outDir);
    },
    buildStart: () => writeFileSync("public/sitemap.xml", sitemapXml(REVIEWS.map((r) => r.id))),
    closeBundle: () => {
      const html = readFileSync(path.join(out, "index.html"), "utf8");
      for (const [route, meta] of Object.entries(pageFiles(REVIEWS))) {
        if (route === "/") continue;
        mkdirSync(path.join(out, route), { recursive: true });
        writeFileSync(path.join(out, route, "index.html"), fill(html, route, meta));
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: { host: "::", port: 8080, hmr: { overlay: false } },
  plugins: [react(), pageHeads(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
  },
  build: {
    // The long-lived vendor code stays out of the app bundle, so a change of words does not make anybody download React again.
    rollupOptions: { output: { manualChunks: { react: ["react", "react-dom", "react-router-dom"], supabase: ["@supabase/supabase-js"] } } },
    chunkSizeWarningLimit: 700,
  },
}));

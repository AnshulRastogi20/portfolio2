import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { auditSite } from "./scripts/audit-pages.mjs";
import { prerender } from "./scripts/prerender.mjs";
import { pullPosts } from "./scripts/pull-posts.mjs";

/** The posts are read first, then every page is written whole into its own file, then the files are checked. A fault stops the build. */
function wholePages(): Plugin {
  let root = "";
  let out = "";
  let site: Record<string, string> = {};
  return {
    name: "whole-pages",
    apply: "build",
    configResolved: (c) => {
      root = c.root;
      out = path.resolve(c.root, c.build.outDir);
      site = c.env;
    },
    buildStart: async () => {
      await pullPosts({ url: site.VITE_SUPABASE_URL, key: site.VITE_SUPABASE_PUBLISHABLE_KEY, root });
    },
    closeBundle: async () => {
      await prerender({ root, out });
      const { faults, pages } = auditSite(out);
      if (faults.length) throw new Error(`The built pages have ${faults.length} faults:\n${faults.join("\n")}`);
      console.log(`${pages} pages written whole and checked`);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: { host: "::", port: 8080, hmr: { overlay: false } },
  plugins: [react(), wholePages(), mode === "development" && componentTagger()].filter(Boolean),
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

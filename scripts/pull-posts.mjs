import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

/**
 * Copies the published blog posts from the database into src/content, so their full text is in the built pages. Runs at the start of every
 * build (vite.config.ts). When the database does not answer, the copy in the repo stands and the build says so: a build never loses a post.
 */
const FIELDS = "slug,title,excerpt,content,published_at,updated_at,read_time,category,tags,cover_url,images";

export async function pullPosts({ url, key, root = process.cwd(), fetcher = fetch, warn = console.warn }) {
  const list = path.join(root, "src/content/posts.json");
  const bodies = path.join(root, "src/content/post-bodies.json");
  let rows;
  try {
    const res = await fetcher(`${url}/rest/v1/blog_posts?select=${FIELDS}&published=eq.true&order=published_at.desc`, { headers: { apikey: key }, signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`status ${res.status}`);
    rows = await res.json();
    if (!Array.isArray(rows) || !rows.length) throw new Error("it returned no posts");
  } catch (e) {
    warn(`Blog posts not read from the database (${e.message}). Building with the copy in src/content.`);
    return false;
  }
  const day = (at) => (at ?? "").slice(0, 10);
  const save = (file, value) => {
    const text = `${JSON.stringify(value, null, 2)}\n`;
    let old = "";
    try {
      old = readFileSync(file, "utf8");
    } catch {
      // First run.
    }
    if (old !== text) writeFileSync(file, text);
  };
  save(list, rows.map((p) => ({ slug: p.slug, title: p.title, excerpt: p.excerpt ?? "", date: day(p.published_at), updated: day(p.updated_at), readTime: p.read_time ?? "", category: p.category ?? "", tags: p.tags ?? [] })));
  save(bodies, Object.fromEntries(rows.map((p) => [p.slug, { content: p.content ?? "", cover: p.cover_url, images: p.images ?? [] }])));
  return true;
}

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

/**
 * Copies what is edited in /admin and has pages of its own, the published blog posts and the reviews, from the database into src/content, so
 * the built pages hold it whole. Runs at the start of every build (vite.config.ts). When the database does not answer, the copy in the repo
 * stands and the build says so: a build never loses a page, and a hiccup there never stops one.
 */
const POST = "slug,title,excerpt,content,published_at,updated_at,read_time,category,tags,cover_url,images";
const REVIEW = "id,quote,author,role,link,photo_url,video_url,featured";
/** What can be the last part of an address without being rewritten. The post form in /admin asks for the same. */
const SLUG = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/i;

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

export async function pullContent({ url, key, root = process.cwd(), fetcher = fetch, warn = console.warn }) {
  const content = (file) => path.join(root, "src/content", file);

  /** The usable rows, or null when there is nothing to replace the last copy with. */
  const read = async (what, query, usable) => {
    try {
      const res = await fetcher(`${url}/rest/v1/${query}`, { headers: { apikey: key }, signal: AbortSignal.timeout(10_000) });
      if (!res.ok) throw new Error(`status ${res.status}`);
      const rows = await res.json();
      if (!Array.isArray(rows) || !rows.length) throw new Error("it returned none");
      for (const r of rows) if (!usable(r)) warn(`Left out of the ${what}: ${r.slug ?? r.id}. It needs a title or a name, words, and an address of plain letters, numbers and dashes.`);
      return rows.filter(usable);
    } catch (e) {
      warn(`The ${what} were not read from the database (${e.message}). Building with the copy in src/content.`);
      return null;
    }
  };

  const [posts, reviews] = await Promise.all([
    read("blog posts", `blog_posts?select=${POST}&published=eq.true&order=published_at.desc`, (p) => SLUG.test(p.slug) && p.title?.trim()),
    read("reviews", `testimonials?select=${REVIEW}&order=display_order`, (r) => r.author?.trim() && r.quote?.trim()),
  ]);
  if (posts) {
    save(content("posts.json"), posts.map((p) => ({ slug: p.slug, title: p.title, excerpt: p.excerpt ?? "", date: day(p.published_at ?? p.updated_at), updated: day(p.updated_at), readTime: p.read_time ?? "", category: p.category ?? "", tags: p.tags ?? [] })));
    save(content("post-bodies.json"), Object.fromEntries(posts.map((p) => [p.slug, { content: p.content ?? "", cover: p.cover_url, images: p.images ?? [] }])));
  }
  if (reviews) save(content("reviews.json"), reviews);
  return { posts: !!posts, reviews: !!reviews };
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { PageTop } from "@/components/PageParts";
import { SignupForm } from "@/components/SignupForm";
import { useLiveFetch } from "@/hooks/useLiveFetch";
import { plain } from "@/lib/plain";
import { BLOG_POSTS } from "@/lib/posts";
import { usePage } from "@/lib/usePage";

interface Post {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: string;
  tags?: string[];
  coverUrl?: string | null;
}

export const postDate = (iso: string) => (iso ? new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "");

const Blog = () => {
  usePage("/blog");
  const [posts, setPosts] = useState<Post[]>(BLOG_POSTS);
  const [q, setQ] = useState("");
  const [tag, setTag] = useState<string | null>(null);

  useLiveFetch(async (isActive) => {
    const { supabase } = await import("@/integrations/supabase/client");
    const { data } = await supabase
      .from("blog_posts")
      .select("slug,title,excerpt,published_at,read_time,category,tags,cover_url")
      .eq("published", true)
      .order("published_at", { ascending: false });
    if (!isActive() || !data?.length) return;
    setPosts(
      data.map((p) => ({ slug: p.slug, title: plain(p.title), excerpt: plain(p.excerpt ?? ""), date: p.published_at ?? "", readTime: p.read_time ?? "", category: p.category ?? "", tags: p.tags ?? [], coverUrl: p.cover_url })),
    );
  });

  const tags = [...new Set(posts.flatMap((p) => p.tags ?? []))];
  const words = q.trim().toLowerCase();
  const list = posts.filter((p) => (!tag || p.tags?.includes(tag)) && (!words || `${p.title} ${p.excerpt}`.toLowerCase().includes(words)));

  return (
    <>
      <PageTop tone="on-plum" title="Notes from" behind="the workbench." lead={<p>What I built, what broke, and what I took from it. The oldest ones are from when I was still learning to code.</p>} />

      <section className="wrap band">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="w-full max-w-sm">
            <label htmlFor="find" className="mb-2 block text-sm font-medium">
              Find a post
            </label>
            <input id="find" type="search" value={q} onChange={(e) => setQ(e.target.value)} className="min-h-[52px] w-full rounded-xl border border-input bg-background px-4 text-base" />
          </div>
          {tags.length > 0 && (
            <div role="group" aria-label="Topic" className="flex flex-wrap gap-2 md:max-w-[60%] md:justify-end">
              {[null, ...tags].map((t) => (
                <button key={t ?? "all"} type="button" aria-pressed={tag === t} onClick={() => setTag(t)} className={`min-h-[44px] rounded-full px-4 text-sm font-medium transition-colors duration-300 ${tag === t ? "bg-foreground text-background" : "bg-paper hover:bg-muted"}`}>
                  {t ?? "All"}
                </button>
              ))}
            </div>
          )}
        </div>

        <ul className="mt-10 md:mt-14" aria-live="polite">
          {list.map((p) => (
            <li key={p.slug} className="border-t border-border last:border-b">
              <Link to={`/blog/${p.slug}`} className="group grid gap-3 py-9 md:grid-cols-[minmax(0,3fr)_minmax(0,8fr)] md:gap-10 md:py-12">
                <p className="text-muted-foreground">
                  {postDate(p.date)}
                  <span className="block">
                    {p.category}, {p.readTime}
                  </span>
                </p>
                <div>
                  <h2 className="t-title !text-[clamp(1.6rem,1.2rem+1.5vw,2.4rem)] group-hover:underline group-hover:decoration-primary group-hover:decoration-2 group-hover:underline-offset-[6px]">{p.title}</h2>
                  <p className="mt-3 max-w-[60ch] text-lg leading-relaxed text-muted-foreground">{p.excerpt}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        {list.length === 0 && <p className="border-t border-border py-10 text-lg">Nothing matches that. Try another word, or choose All.</p>}
      </section>

      <section className="bg-paper">
        <div className="wrap band grid gap-10 md:grid-cols-2 md:gap-16">
          <h2 className="t-title max-w-[14ch]">Get new posts in your inbox.</h2>
          <SignupForm ctaLabel="Join" />
        </div>
      </section>
    </>
  );
};

export default Blog;

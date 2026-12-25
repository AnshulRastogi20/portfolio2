import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Share2, X } from "lucide-react";
import { toast } from "sonner";
import { Answer } from "@/components/Answer";
import { SignupForm } from "@/components/SignupForm";
import bodies from "@/content/post-bodies.json";
import { useLiveFetch } from "@/hooks/useLiveFetch";
import { plain } from "@/lib/plain";
import { BLOG_POSTS } from "@/lib/posts";
import { PAGES } from "@/lib/pages";
import { usePage } from "@/lib/usePage";
import { postDate } from "./Blog";
import NotFound from "./NotFound";

interface PostData {
  slug: string;
  title: string;
  excerpt: string;
  content?: string;
  date: string;
  readTime: string;
  category: string;
  tags?: string[];
  cover?: string | null;
  images?: string[];
}

/** The posts open with their own title as a heading. The page already shows it. */
const withoutTitle = (md: string) => md.replace(/^\s*#\s[^\n]*\n+/, "");

/** The post as it was when the site was built, whole. The database's copy replaces it when it answers. */
const builtIn = (slug: string): PostData | null => {
  const line = BLOG_POSTS.find((p) => p.slug === slug);
  const body = (bodies as Record<string, { content: string; cover: string | null; images: string[] }>)[slug];
  return line ? { ...line, ...body, content: plain(body?.content ?? "") } : null;
};

const PROSE =
  "text-lg leading-[1.75] [&_h1]:t-title [&_h2]:mb-4 [&_h2]:mt-14 [&_h2]:text-[1.7rem] [&_h2]:leading-tight [&_h3]:mb-3 [&_h3]:mt-10 [&_h3]:text-xl [&_p]:my-5 [&_a]:underline [&_a]:decoration-primary [&_a]:decoration-2 [&_a]:underline-offset-4 [&_ul]:my-5 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-5 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-2 [&_blockquote]:my-9 [&_blockquote]:font-display [&_blockquote]:text-2xl [&_blockquote]:leading-snug [&_code]:rounded [&_code]:bg-paper [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.9em] [&_pre]:my-6 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-paper [&_pre]:p-5 [&_img]:my-8 [&_img]:rounded-2xl";

const Post = ({ slug }: { slug: string }) => {
  const [known] = useState(() => builtIn(slug));
  const [post, setPost] = useState<PostData | null>(known);
  const [more, setMore] = useState<PostData[]>(BLOG_POSTS);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "failed">("loading");
  const [big, setBig] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useLiveFetch(
    async (isActive) => {
      try {
        const { supabase } = await import("@/integrations/supabase/client");
        const { data, error } = await supabase.from("blog_posts").select("*").eq("slug", slug).eq("published", true).maybeSingle();
        if (!isActive()) return;
        if (error) throw error;
        // Taken down in /admin: the built copy goes too. It only stands in while the database cannot answer.
        if (!data) return setState("missing");
        setPost({ slug: data.slug, title: plain(data.title), excerpt: plain(data.excerpt ?? ""), content: plain(data.content ?? ""), date: data.published_at ?? "", readTime: data.read_time ?? "", category: data.category ?? "", tags: data.tags ?? [], cover: data.cover_url, images: data.images ?? [] });
        setState("ready");
        const { data: others } = await supabase.from("blog_posts").select("slug,title,excerpt,published_at,read_time,category").eq("published", true).neq("slug", slug).limit(3);
        if (isActive() && others?.length) setMore(others.map((p) => ({ slug: p.slug, title: plain(p.title), excerpt: plain(p.excerpt ?? ""), date: p.published_at ?? "", readTime: p.read_time ?? "", category: p.category ?? "" })));
      } catch {
        if (isActive()) setState("failed");
      }
    },
    [slug],
  );

  usePage(`/blog/${slug}`, PAGES[`/blog/${slug}`] ?? (post && { title: `${post.title} | Sight of Anshul`, description: post.excerpt }));

  useEffect(() => {
    if (big) dialog.current?.showModal();
  }, [big]);

  const share = async () => {
    const url = `${window.location.origin}/blog/${slug}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: post?.title, url });
        return;
      } catch {
        // Closed without sharing. Copying still helps.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link. Copy it from the address bar.");
    }
  };

  if (state === "missing") return <NotFound />;
  if (!post) return <div className="min-h-[80vh]" aria-busy="true" />;
  const gallery = (post.images ?? []).filter(Boolean);

  return (
    <>
      <article>
        <header className="p-2 sm:p-3">
          <div className="panel on-plum">
            <div className="mx-auto max-w-[56rem] px-5 pb-12 pt-32 sm:px-10 md:pb-20 md:pt-44">
              <Link to="/blog" className="link py-1 font-semibold">
                All posts
              </Link>
              <h1 className="t-hero mt-6 break-words !text-[clamp(2.2rem,1.5rem+3vw,4rem)]">{post.title}</h1>
              <p className="mt-6 text-lg leading-relaxed text-muted-foreground md:text-xl">{post.excerpt}</p>
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-muted-foreground">
                <p>
                  {postDate(post.date)}. {post.category}, {post.readTime}.
                </p>
                <button type="button" onClick={share} className="btn btn-line btn-sm">
                  <Share2 aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} /> Share
                </button>
              </div>
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-[44rem] px-5 py-14 sm:px-8 md:py-20">
          <Answer path={`/blog/${slug}`} narrow />
          {post.cover && <img src={post.cover} alt="" className="mb-12 w-full rounded-2xl" />}
          {post.content ? (
            <div id="story" className={PROSE}>
              {/* The page has its one main heading above. */}
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ h1: "h2" }}>{withoutTitle(post.content)}</ReactMarkdown>
            </div>
          ) : (
            state === "failed" && <p className="text-lg">This post could not be loaded just now. Reload the page to try again.</p>
          )}
          {!!post.tags?.length && <p className="mt-12 border-t border-border pt-6 text-muted-foreground">Filed under {post.tags.join(", ")}</p>}
          {gallery.length > 0 && (
            <section className="mt-14">
              <h2 className="t-name">Gallery</h2>
              <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">
                {gallery.map((src, i) => (
                  <li key={src}>
                    <button type="button" onClick={() => setBig(src)} aria-label={`Open picture ${i + 1}`} className="shot block aspect-square w-full">
                      <img src={src} alt={`${post.title}, picture ${i + 1}`} loading="lazy" decoding="async" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </article>

      <section className="bg-paper">
        <div className="wrap band grid gap-14 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="t-title">Keep reading</h2>
            <ul className="mt-7">
              {more
                .filter((p) => p.slug !== slug)
                .slice(0, 3)
                .map((p) => (
                  <li key={p.slug} className="border-t border-border last:border-b">
                    <Link to={`/blog/${p.slug}`} className="block py-5 text-lg font-medium leading-snug hover:underline hover:decoration-primary hover:decoration-2 hover:underline-offset-4">
                      {p.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
          <div>
            <h2 className="t-title">Liked this?</h2>
            <p className="mb-7 mt-4 text-lg text-muted-foreground">Get the next one in your inbox.</p>
            <SignupForm ctaLabel="Join" />
          </div>
        </div>
      </section>

      {big && (
        <dialog ref={dialog} onClose={() => setBig(null)} onClick={() => dialog.current?.close()} className="max-h-[92vh] max-w-[92vw] rounded-2xl bg-transparent p-0 backdrop:bg-black/80">
          <img src={big} alt="" className="max-h-[92vh] max-w-full object-contain" />
          <button type="button" aria-label="Close" className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-background">
            <X className="h-5 w-5" />
          </button>
        </dialog>
      )}
    </>
  );
};

/** One post, one mount: going from post to post starts clean, so the last post can never stand at the new address. */
const BlogPost = () => {
  const { slug = "" } = useParams();
  return <Post key={slug} slug={slug} />;
};

export default BlogPost;

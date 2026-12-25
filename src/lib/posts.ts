import list from "../content/posts.json";
import { plain } from "./plain";

export interface PostLine {
  slug: string;
  title: string;
  excerpt: string;
  /** Both as YYYY-MM-DD. */
  date: string;
  updated: string;
  readTime: string;
  category: string;
  tags: string[];
}

/** The posts that were in the database when the site was built (scripts/pull-content.mjs). Their text is in content/post-bodies.json. */
export const BLOG_POSTS: PostLine[] = (list as PostLine[]).map((p) => ({ ...p, title: plain(p.title), excerpt: plain(p.excerpt) }));

import { ANSWERS } from "./answers";
import { BLOG_POSTS } from "./posts";
import { PACK_UPGRADE, PRODUCTS_FOR_SALE } from "./productsForSale";
import { nameSlug } from "./reviews";

/**
 * Title, description and share picture of every page, once. usePage() puts them in the open page; the build writes them into the page's
 * own file with its full text (scripts/prerender.mjs), because search engines, AI crawlers and WhatsApp read it without running the site.
 * The sitemap comes from here too. A page in lib/answers.ts may carry the title and description search should show instead.
 */
export const ORIGIN = "https://www.sightofanshul.com";
/** The share picture of a page without its own. index.html names it too. */
export const SHARE_IMAGE = "/og/home-hand.jpg";

export interface PageMeta {
  title: string;
  description: string;
  image?: string;
  /** Kept out of search and the sitemap. */
  hidden?: boolean;
}

const end = " | Sight of Anshul";

export const PAGES: Record<string, PageMeta> = {
  "/": { title: "Anshul Rastogi: see the problem behind the problem", description: "I run several businesses on my own. Playbooks, tools and a one-hour call for founders, from $15." },
  "/products": { title: `Products and prices${end}`, description: "Five downloads, one pack with all of them, and one live call, from $15. Each comes from something I built or run. Paid once." },
  "/one-chat": { title: `Run Your Company From One Chat, free${end}`, description: "Get the folder free. A small starter setup for your own Claude app on a computer. It works when you open it; SIGHT is the full one.", image: "/og/one-chat-free.jpg" },
  "/ai-product": { title: `Build an AI Product Strangers Pay For, $25${end}`, description: "The real story of Trikaal, my own AI product, in 47 pages. What sold, what lost money, and five files to try it with your idea.", image: "/og/ai-product.jpg" },
  "/reel-factory": { title: `The Reel Factory, $19${end}`, description: "Type what the reel is about. Get a finished, captioned video, made on your own computer. No camera, no editing.", image: "/og/reel-factory-kit.jpg" },
  "/comment-to-customer": { title: `Comment to Customer, $15${end}`, description: "Ten Instagram message flows, already written, and the method that turns a comment into a sale.", image: "/og/comment-to-customer.jpg" },
  "/zero-to-50": { title: `Zero to 50 Clicks a Day, $19${end}`, description: "How one free tool took my small site from 4 Google clicks in January to about 49 a day in December 2026. No Google Ads, no paid backlinks.", image: "/og/zero-to-50.jpg" },
  "/ads-with-claude": { title: `What Is Wrong With My Ads? $99${end}`, description: "See what your Meta ads leave you after costs, and the one thing to fix first. A money sheet, a check for Claude, six repair sheets and a 98-page guide.", image: "/og/my-ads-kit.jpg" },
  "/business-pack": { title: `The All-in-One Business Pack, $79${end}`, description: "All five products, the free One Chat folder, and a 41-page guide to the steps they leave out, from picking a name to keeping records.", image: "/og/business-pack-five.jpg" },
  "/live-call": { title: `First Job Call, $99${end}`, description: "One hour, just you and me. You share your screen and we get one job working in your own Claude, with your company in it.", image: "/og/live-call-hand.jpg" },
  "/ads-call": { title: `First Ads Call, $99${end}`, description: "One hour, just you and me. We do your first ads check together, with the kit What Is Wrong With My Ads? You share your screen and do the clicking.", image: "/og/live-call-hand.jpg" },
  "/work": { title: `What I run${end}`, description: "Socioverse, Trikaal, Zotoloop, Lockmeter, Up N Running and BunkToBrains: what each one does, and Socioverse up close." },
  "/skills": { title: `Projects and skills${end}`, description: "Web and AI systems, video editing and graphic design: the projects I built and the tools I use." },
  "/services": { title: `Six systems I built for businesses${end}`, description: "Outreach, voice, content and proposal systems that Up N Running built for clients between June 2025 and June 2026." },
  "/achievements": { title: `Awards and certificates${end}`, description: "Certificates, awards and dated proof of work, with what did not work on the same page." },
  "/now": { title: `What I'm doing now${end}`, description: "What I am running, making and talking about this month, and what this page said before." },
  "/careers": { title: `Careers${end}`, description: "Where the open roles are, and the first three roles I wrote for Socioverse and Up N Running." },
  "/about": { title: `About Anshul Rastogi${end}`, description: "I run several businesses on my own. Every week I find the problem behind the problem, in my companies, with people and in life." },
  "/courses": { title: `AI Sight, the free course${end}`, description: "14 lectures on building your own AI systems, 2 hours 18 minutes, free on YouTube.", image: "/og/courses.jpg" },
  "/coaching": { title: `AI Sight build session, Rs 799${end}`, description: "Sixty minutes, one to one. We build one working AI system on your computer, with your data." },
  "/blog": { title: `Blog${end}`, description: "What I built, what broke and what I took from it, written down." },
  "/reviews": { title: `Reviews${end}`, description: "What people who worked with me or used what I built said, word for word." },
  "/newsletter": { title: `Newsletter${end}`, description: "One email a week at most, about what I am building and what I find." },
  "/contact": { title: `Contact${end}`, description: "Ask a question, sort out an order or a refund, or just say hello. It reaches me." },
  "/resume": { title: `Resume${end}`, description: "Where Anshul Rastogi has worked, what he built there, and how to ask for the full CV." },
  "/workbook": { title: "The AI Sight workbook, free", description: "One PDF with a section for every lecture of the free AI Sight course. Every prompt and command, ready to copy.", image: "/og/courses.jpg" },
  "/terms": { title: `Terms${end}`, description: "What you buy on this site, and on what terms." },
  "/refund-policy": { title: `Refunds and cancellation${end}`, description: "When you get your money back for the downloads and the calls, and how to ask." },
  "/delivery": { title: `Delivery${end}`, description: "How the files and the calls reach you. Nothing is posted." },
  "/privacy": { title: `Privacy${end}`, description: "What this site collects, why, and how to have it deleted." },
  "/order": { title: `Your order${end}`, description: "Your files, and the booking link if you bought the call.", hidden: true },
  "/unsubscribe": { title: `Unsubscribe${end}`, description: "How to stop getting email from me.", hidden: true },
};
/** Words from /admin, no longer than search shows, cut between two words. */
const fit = (text: string): string => (text.length <= 160 ? text : `${text.slice(0, 157).replace(/\s+\S*$/, "")}...`);
for (const p of BLOG_POSTS) PAGES[`/blog/${p.slug}`] = { title: `${p.title}${end}`, description: fit(p.excerpt.trim() || `${p.title}, a post by Anshul Rastogi.`) };
for (const [path, a] of Object.entries(ANSWERS)) {
  if (!PAGES[path]) continue;
  if (a.title) PAGES[path].title = `${a.title}${end}`;
  if (a.description) PAGES[path].description = a.description;
}

/** Real addresses with nothing to read before the app runs: their file is an empty page that starts the app. Never in search. */
export const APP_ONLY: Record<string, PageMeta> = {
  "/admin": { title: `Admin${end}`, description: "The owner's dashboard.", hidden: true },
  "/admin/login": { title: `Sign in${end}`, description: "The owner's dashboard.", hidden: true },
  ...Object.fromEntries(PRODUCTS_FOR_SALE.map((p) => [`/buy/${p.id}`, { title: `Buy ${p.name}${end}`, description: `Pay for ${p.name}.`, hidden: true }])),
  [`/buy/${PACK_UPGRADE}`]: { title: `Upgrade to the pack${end}`, description: "For buyers, from their order page.", hidden: true },
};

/** Old addresses and where they live now. vercel.json and public/_redirects answer them on the server; App.tsx covers a link followed inside the site. */
export const MOVED: Record<string, string> = {
  "/shop/socioverse": "/work#socioverse",
  "/shop/:slug": "/services",
  "/shop": "/products",
  "/uses": "/about",
  "/courses/:slug": "/courses",
  "/resume.pdf": "/resume",
};

interface ReviewLine {
  id: string;
  author: string;
  quote: string;
}

export const reviewMeta = (r: Omit<ReviewLine, "id">): PageMeta => ({ title: `${r.author} on Anshul${end}`, description: `“${fit(r.quote)}”` });

/** Everything the build writes a file for: the pages above, and each review under its id and its older name link. */
export const pageFiles = (reviews: ReviewLine[]): Record<string, PageMeta> => ({
  ...PAGES,
  ...Object.fromEntries(reviews.flatMap((r) => [r.id, nameSlug(r.author)].map((at) => [`/reviews/${at}`, reviewMeta(r)]))),
});

/** The one address a page counts under: no slash at the end, and a review's older name link counts as the review itself. */
export const canonicalPath = (path: string, reviews: Pick<ReviewLine, "id" | "author">[]): string => {
  const p = path.replace(/\/+$/, "") || "/";
  const review = reviews.find((r) => p === `/reviews/${nameSlug(r.author)}`);
  return review ? `/reviews/${review.id}` : p;
};

/** lastmod only where the date is real: a post's own. A made-up date teaches Google to ignore all of them. */
export const sitemapXml = (reviewIds: string[]): string => {
  const paths = [...Object.keys(PAGES).filter((p) => !PAGES[p].hidden), ...reviewIds.map((id) => `/reviews/${id}`)];
  const updated = Object.fromEntries(BLOG_POSTS.map((p) => [`/blog/${p.slug}`, p.updated]));
  const line = (p: string) => `  <url><loc>${ORIGIN}${p}</loc>${updated[p] ? `<lastmod>${updated[p]}</lastmod>` : ""}</url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map(line).join("\n")}\n</urlset>\n`;
};

import { ADS_CALL, BUSINESS_PACK, CATALOG, LIVE_CALL, ONE_CHAT } from "@/lib/catalog";
import { COURSE, SITE } from "@/lib/data";
import { APP_ONLY, canonicalPath, ORIGIN, PAGES, SHARE_IMAGE, type PageMeta } from "@/lib/pages";
import { BLOG_POSTS } from "@/lib/posts";
import { productForSale, type ProductId } from "@/lib/productsForSale";
import { REVIEWS } from "@/lib/reviews";

/**
 * What the build writes into the head of each page. Only true things: a price comes from the price list, "in stock" from whether it can be
 * bought, questions from the page itself. No rating or review markup: nobody has reviewed a product, and nobody ever gave a rating.
 */
const PERSON = `${ORIGIN}/#person`;
const SITE_ID = `${ORIGIN}/#website`;
const { twitter, github, linkedin, instagram, youtube } = SITE.socials;

const DOWNLOADS = [...Object.values(CATALOG), BUSINESS_PACK];
const CALLS = [LIVE_CALL, ADS_CALL];

const everywhere = [
  {
    "@type": "Person",
    "@id": PERSON,
    name: SITE.fullName,
    alternateName: SITE.brand,
    url: `${ORIGIN}/`,
    image: ORIGIN + SHARE_IMAGE,
    jobTitle: "Founder",
    description: "Founder from Delhi, India. He runs Socioverse, Trikaal, Zotoloop, Lockmeter and Up N Running, and co-founded BunkToBrains.",
    homeLocation: { "@type": "Place", name: SITE.location },
    sameAs: [youtube, instagram, linkedin, twitter, github],
  },
  { "@type": "WebSite", "@id": SITE_ID, url: `${ORIGIN}/`, name: SITE.brand, alternateName: SITE.fullName, inLanguage: "en", publisher: { "@id": PERSON } },
];

const offers = (id: ProductId, url: string) => {
  const p = productForSale(id);
  const availability = `https://schema.org/${p.checkoutUrl ? "InStock" : "OutOfStock"}`;
  const offer = { "@type": "Offer", url, availability, seller: { "@id": PERSON } };
  return [
    { ...offer, price: p.price, priceCurrency: "USD" },
    { ...offer, price: p.priceInr, priceCurrency: "INR", eligibleRegion: { "@type": "Country", name: "IN" } },
  ];
};

const name = (title: string) => title.split(" | ")[0].replace(/, \$\d+$/, "");

const trail = (path: string, title: string) => {
  const parent = path.startsWith("/blog/") ? "/blog" : path.startsWith("/reviews/") ? "/reviews" : [...DOWNLOADS, ONE_CHAT, ...CALLS].some((p) => p.path === path) ? "/products" : null;
  const steps = [["/", "Home"], ...(parent ? [[parent, name(PAGES[parent].title)]] : []), [path, name(title)]];
  return { "@type": "BreadcrumbList", itemListElement: steps.map(([p, label], i) => ({ "@type": "ListItem", position: i + 1, name: label, item: ORIGIN + p })) };
};

export interface Question {
  q: string;
  a: string;
}

const graph = (path: string, meta: PageMeta, questions: Question[]) => {
  const url = ORIGIN + path;
  const own: object[] = [];
  const product = DOWNLOADS.find((p) => p.path === path);
  const post = BLOG_POSTS.find((p) => path === `/blog/${p.slug}`);
  if (product) own.push({ "@type": "Product", "@id": `${url}#product`, name: product.name, description: product.line, image: ORIGIN + product.image.src, url, brand: { "@type": "Brand", name: SITE.brand }, offers: offers(product.id, url) });
  const call = CALLS.find((c) => c.path === path);
  if (call) own.push({ "@type": "Service", "@id": `${url}#service`, name: call.name, description: call.line, url, provider: { "@id": PERSON }, offers: offers(call.id, url) });
  if (path === "/courses")
    own.push({
      "@type": "Course",
      "@id": `${url}#course`,
      name: COURSE.name,
      description: meta.description,
      url,
      provider: { "@id": PERSON },
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: 0, priceCurrency: "USD", category: "Free" },
      hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: `PT${COURSE.runtime.replace(/\s+/g, "").toUpperCase()}`, url: COURSE.playlist },
    });
  if (path === "/about") own.push({ "@type": "ProfilePage", "@id": `${url}#page`, url, name: name(meta.title), mainEntity: { "@id": PERSON } });
  if (post)
    own.push({
      "@type": "BlogPosting",
      "@id": `${url}#post`,
      headline: post.title,
      description: meta.description,
      url,
      mainEntityOfPage: url,
      datePublished: post.date,
      dateModified: post.updated,
      image: ORIGIN + (meta.image ?? SHARE_IMAGE),
      author: { "@id": PERSON },
      publisher: { "@id": PERSON },
      keywords: post.tags.join(", "),
    });
  if (questions.length) own.push({ "@type": "FAQPage", "@id": `${url}#faq`, mainEntity: questions.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  return { "@context": "https://schema.org", "@graph": [...everywhere, ...own, ...(path === "/" ? [] : [trail(path, meta.title)])] };
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** index.html with this page's own head. `questions` are the ones standing on the page. */
export const headFor = (html: string, route: string, meta: PageMeta, questions: Question[]): string => {
  const path = canonicalPath(route, REVIEWS);
  const content = (attr: string, value: string) => {
    const tag = new RegExp(`(<meta\\s+${attr}\\s+content=")[^"]*`);
    if (!tag.test(html)) throw new Error(`index.html has no <meta ${attr}>`);
    html = html.replace(tag, (_, start) => start + esc(value));
  };
  html = html.replace(/<title>[^<]*/, () => `<title>${esc(meta.title)}`);
  content('name="description"', meta.description);
  content('property="og:title"', meta.title);
  content('property="og:description"', meta.description);
  content('property="og:url"', ORIGIN + path);
  content('property="og:image"', ORIGIN + (meta.image ?? SHARE_IMAGE));
  const post = BLOG_POSTS.find((p) => path === `/blog/${p.slug}`);
  if (post) content('property="og:type"', "article");
  const extra = meta.hidden
    ? ['<meta name="robots" content="noindex" />']
    : [
        `<link rel="canonical" href="${ORIGIN}${path}" />`,
        ...(post ? [`<meta property="article:published_time" content="${post.date}" />`, `<meta property="article:modified_time" content="${post.updated}" />`] : []),
        // "<" is written as an escape, so no text on a page can end the block early.
        `<script type="application/ld+json">${JSON.stringify(graph(path, meta, questions)).replace(/</g, "\\u003c")}</script>`,
      ];
  return html.replace("</head>", () => `${extra.map((l) => `  ${l}\n`).join("  ")}  </head>`);
};

/** The same pages as a plain list, for AI assistants that look for one. */
export const llmsTxt = (): string => {
  const line = (p: string) => `- [${name(PAGES[p].title)}](${ORIGIN}${p}): ${PAGES[p].description}`;
  const open = Object.keys(PAGES).filter((p) => !PAGES[p].hidden && !(p in APP_ONLY));
  const posts = open.filter((p) => p.startsWith("/blog/"));
  return `# ${SITE.brand}\n\n> ${PAGES["/about"].description}\n\n## Pages\n\n${open.filter((p) => !posts.includes(p)).map(line).join("\n")}\n\n## Posts\n\n${posts.map(line).join("\n")}\n`;
};

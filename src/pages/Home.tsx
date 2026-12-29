import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { CATALOG, LISTED, LIVE_CALL, ONE_CHAT, SIGHT_PRICE, SIGHT_URL, type CatalogEntry } from "@/lib/catalog";
import { SITE } from "@/lib/data";
import { useReviews } from "@/lib/reviews";
import { usePage } from "@/lib/usePage";
import { NotOnSale, priceOf } from "@/components/Buy";
import { Lens } from "@/components/Lens";
import { ReelLoop } from "@/components/ReelLoop";
import { BLOG_POSTS } from "@/lib/posts";
import { BtnArrow, Rise, Words } from "@/components/motion";

const RUNS = [
  { name: "Socioverse", href: SITE.socials.socioverse, logo: "/media/logo-socioverse.png", shot: "/media/run-socioverse.webp", tray: "bg-[#F1DCE7]", span: "md:col-span-7", line: "Takes a stranger from a reel, to a DM, to a sale." },
  { name: "Trikaal", href: "https://www.mytrikaal.in", logo: "/media/logo-trikaal.svg", shot: "/media/run-trikaal.webp", tray: "bg-[#FBE7B8]", span: "md:col-span-5", line: "Birth chart readings. Code does the maths, AI does the writing." },
  { name: "Zotoloop", href: "https://www.zotoloop.com", logo: "/media/logo-zotoloop.svg", shot: "/media/run-zotoloop.webp", tray: "bg-[#CFE6E2]", span: "md:col-span-5", line: "Finds the leads, writes the first email, follows up." },
  { name: "Lockmeter", href: "https://lockmeter.com", logo: "/media/logo-lockmeter.svg", shot: "/media/run-lockmeter.webp", tray: "bg-[#E4E7E1]", span: "md:col-span-7", line: "Shows where your working hours go." },
];

const Pages = ({ p, page, alt }: { p: CatalogEntry; page: string; alt: string }) => (
  <div className="relative mx-auto h-full min-h-[17rem] w-full max-w-[460px]">
    <Rise tilt="14deg" className="absolute right-[4%] top-[9%] w-[54%]">
      <img src={page} alt={alt} width={700} height={950} loading="lazy" decoding="async" className="w-full rotate-[7deg] rounded-lg shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)] transition-transform duration-700 [transition-timing-function:var(--ease)] group-hover:translate-x-3 group-hover:rotate-[10deg]" />
    </Rise>
    <Rise tilt="-14deg" delay={90} className="absolute left-[4%] top-[4%] w-[56%]">
      <img src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} loading="lazy" decoding="async" className="w-full -rotate-[5deg] rounded-lg shadow-[0_30px_60px_-18px_rgb(0_0_0/0.65)] ring-1 ring-white/10 transition-transform duration-700 [transition-timing-function:var(--ease)] group-hover:-translate-x-2 group-hover:-rotate-[8deg]" />
    </Rise>
  </div>
);

const Panel = ({ i, p, tone, children }: { i: number; p: (typeof LISTED)[number]; tone: string; children: ReactNode }) => (
  <li style={{ "--i": i } as CSSProperties} className="pb-4 md:pb-6">
    <Link to={p.path} className={`panel group grid min-h-[34rem] shadow-[0_-14px_40px_-24px_rgb(0_0_0/0.55)] md:min-h-[33rem] md:grid-cols-2 ${tone}`}>
      <div className="flex flex-col items-start p-7 sm:p-10 lg:p-14">
        <p className="font-display text-5xl font-semibold tabular-nums md:text-7xl">{priceOf(p.id)}<NotOnSale id={p.id} /></p>
        <h3 className="t-title mt-4 md:mt-auto md:pt-10">{p.name}</h3>
        <p className="mt-3 max-w-[40ch] leading-relaxed text-muted-foreground md:mt-4 md:text-lg">{p.line}</p>
        <span className="btn btn-main mt-6 md:mt-8">
          See what's inside <BtnArrow />
        </span>
      </div>
      <div className="relative min-h-0 overflow-hidden p-5 pt-0 md:p-10">{children}</div>
    </Link>
  </li>
);

const Offers = () => {
  const { "ai-product": ai, "reel-factory": reel, "comment-to-customer": comment, "zero-to-50": search, "ads-with-claude": ads } = CATALOG;
  return (
    <section id="products" className="wrap pb-24 md:pb-36">
      <h2 className="t-title max-w-[16ch]">Take the part you need.</h2>
      <p className="t-lead mt-5">Each one comes from something I built or run. One Chat is free. The others have one price, paid once.</p>
      <ul className="stack mt-10 md:mt-14">
        <Panel i={0} p={ONE_CHAT} tone="on-amber">
          <Rise className="h-full">
            <div className="tray h-full">
              <div className="shot h-full min-h-[14rem]">
                <img src={ONE_CHAT.image.src} alt={ONE_CHAT.image.alt} width={1600} height={900} loading="lazy" decoding="async" className="transition-transform duration-1000 [transition-timing-function:var(--ease)] group-hover:scale-105" />
              </div>
            </div>
          </Rise>
        </Panel>
        <Panel i={1} p={ai} tone="on-plum">
          <Pages p={ai} page="/media/page-ai-product.webp" alt="Page 24 of the long version: write one message, and make three ads of it" />
        </Panel>
        <Panel i={2} p={search} tone="on-morning">
          <Pages p={search} page="/media/page-zero-to-50.webp" alt="Page 8: the free tool got 2,315 clicks, the article got 339" />
        </Panel>
        <Panel i={3} p={comment} tone="on-teal">
          <Pages p={comment} page="/media/page-comment.webp" alt="Page 18 of the long version: the finished messages for a hair salon" />
        </Panel>
        <Panel i={4} p={ads} tone="on-plum">
          <Pages p={ads} page="/media/kit-page-repair.webp" alt="Repair sheet 3 of 6: people tap the ad, but never arrive on the page" />
        </Panel>
        <Panel i={5} p={reel} tone="on-night">
          <ReelLoop className="w-[46%] max-w-[250px] sm:w-[250px] sm:max-w-none" />
        </Panel>
      </ul>

      <p className="t-lead mt-16 md:mt-24">Two ways to have me set something up for you. They are different things: a small starter setup, or the full system.</p>
      <div className="mt-7 grid gap-5 md:grid-cols-12">
        <Link to={LIVE_CALL.path} className="panel group flex flex-col items-start bg-[#FBE7B8] p-7 sm:p-10 md:col-span-5">
          <p className="font-display text-4xl font-semibold tabular-nums">{priceOf("live-call")}</p>
          <h3 className="t-name mt-5">Do it with me, live</h3>
          <p className="mb-8 mt-3 leading-relaxed text-foreground/80">
            The First Job Call: one hour by video. We get one job working in your own Claude app, a small starter setup with your company in it. It works whenever you open it and ask. The free One Chat folder is included.
          </p>
          <span className="btn btn-line mt-auto">
            See the call <BtnArrow />
          </span>
        </Link>
        <a href={SIGHT_URL} className="panel on-night group flex flex-col md:col-span-7">
          <div className="flex flex-col items-start p-7 sm:p-10">
            <p className="font-display text-4xl font-semibold tabular-nums">{SIGHT_PRICE.short}</p>
            <h3 className="t-name mt-5">Have it installed in your company</h3>
            <p className="mb-8 mt-3 leading-relaxed text-muted-foreground">This one is SIGHT, the full system I run my own companies on. It lives on your company's own server and also works on its own. {SIGHT_PRICE.line} {SIGHT_PRICE.terms} {SIGHT_PRICE.founding}</p>
            <span className="btn btn-line mt-auto">
              See SIGHT <BtnArrow />
            </span>
          </div>
          <div className="mt-auto px-7 pb-7 sm:px-10 sm:pb-10">
            <img src="/media/sight-job.webp" alt="A finished job in my own SIGHT: email this week's summary to my inbox" width={848} height={308} loading="lazy" decoding="async" className="w-full max-w-[30rem] rounded-2xl ring-1 ring-border" />
          </div>
        </a>
      </div>
    </section>
  );
};

const Home = () => {
  usePage("/");
  const reviews = useReviews();
  const lead = reviews.find((r) => r.author === "Norton Wong") ?? reviews[0];
  const others = reviews.filter((r) => ["Ankur Warikoo", "Mradul Sharma", "Utkarsh Bhatia"].includes(r.author));

  return (
    <>
      <section className="p-2 sm:p-3">
        <div className="panel on-night relative isolate flex min-h-[calc(100svh-1rem)] flex-col justify-end !bg-[#1d0807] lg:min-h-[min(calc(100svh-1.5rem),54rem)] lg:justify-center">
          <picture className="eye-open absolute inset-x-0 top-0 -z-10 block aspect-square max-h-[100svh] w-full overflow-hidden lg:left-auto lg:aspect-auto lg:h-full lg:max-h-none lg:w-[80%]" style={{ "--ex": "58%" } as CSSProperties}>
            <source media="(min-width: 1024px)" srcSet="/media/anshul-wide.webp" />
            <img src="/media/anshul-square.webp" alt="Anshul Rastogi at his desk, making a point with one hand" width={1080} height={1080} fetchPriority="high" className="settle h-full w-full object-cover lg:object-[85%_30%] xl:object-[100%_30%]" />
          </picture>
          <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 aspect-square max-h-[100svh] w-full bg-[linear-gradient(to_top,#1d0807,rgb(29_8_7/0.5)_20%,transparent_42%)] lg:inset-0 lg:aspect-auto lg:max-h-none lg:bg-[linear-gradient(to_right,#1d0807_20%,rgb(29_8_7/0.8)_30%,rgb(29_8_7/0.25)_42%,transparent_52%)]" />
          <div className="mx-auto w-full max-w-[1320px] px-5 pb-8 pt-[min(calc(100vw-7rem),60svh)] sm:px-10 lg:px-16 lg:py-28">
            <h1 className="t-hero max-w-[9ch] md:!text-[clamp(3.4rem,6.1vw,5.9rem)]">
              <span className="relative z-10 block">See the problem</span>
              <span className="behind-line block text-brand">behind the problem.</span>
            </h1>
            <p className="mt-5 max-w-[40ch] lg:max-w-[32ch] text-lg leading-relaxed text-muted-foreground md:mt-8 md:text-xl md:leading-relaxed">
              I'm Anshul. I run several businesses on my own, and I sell founders the systems I run them with. From {priceOf("comment-to-customer")}.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3 md:mt-10">
              <a href="#products" className="btn btn-main">
                See the products <BtnArrow />
              </a>
              <Link to="/about" className="link py-2 font-semibold">
                Who I am
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Lens />
      <Offers />

      <section className="bg-paper">
        <div className="wrap band">
          <h2 className="t-title max-w-[22ch]">What I run, on my own.</h2>
          <p className="t-lead mt-5">I design them, build them, sell them and answer for them. Every product above comes from this work.</p>
          <ul className="-mx-5 mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 md:mx-0 md:mt-16 md:grid md:grid-cols-12 md:gap-6 md:overflow-visible md:px-0 md:pb-0">
            {RUNS.map((r) => (
              <li key={r.name} className={`w-[84%] shrink-0 snap-center md:w-auto ${r.span}`}>
                <a href={r.href} className={`panel group flex h-full flex-col p-2.5 ${r.tray}`}>
                  <div className="overflow-hidden rounded-[1.25rem] md:rounded-[1.7rem]">
                    <div className="transition-transform duration-1000 [transition-timing-function:var(--ease)] group-hover:scale-[1.04]">
                      <img src={r.shot} alt={`The ${r.name} home page`} width={1200} height={750} loading="lazy" decoding="async" className="drift aspect-[16/10] w-full object-cover object-top md:h-[21rem]" />
                    </div>
                  </div>
                  <div className="flex items-start gap-4 px-4 pb-4 pt-6 sm:px-6">
                    <img src={r.logo} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 shrink-0 rounded-xl object-contain" />
                    <div className="min-w-0 flex-1">
                      <h3 className="t-name">{r.name}</h3>
                      <p className="mt-1 leading-relaxed text-foreground/75">{r.line}</p>
                    </div>
                    <ArrowUpRight aria-hidden="true" className="mt-1 h-6 w-6 shrink-0 transition-transform duration-500 [transition-timing-function:var(--ease)] group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={1.5} />
                  </div>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-12 max-w-[60ch] text-lg leading-relaxed">
            I also run{" "}
            <a href={SITE.socials.upnrunning} className="link font-medium">
              Up N Running
            </a>
            , where I build software and AI systems for other companies.
          </p>
        </div>
      </section>

      <section className="px-2 sm:px-3">
        <h2 className="sr-only">What people say</h2>
        <div className="panel on-plum my-2 sm:my-3">
          <div className="wrap band">
            <figure>
              <blockquote className="lit font-display text-[clamp(1.75rem,1.1rem+3vw,3.7rem)] font-semibold leading-[1.1]">
                <Words text={`“${lead.quote}”`} />
              </blockquote>
              <figcaption className="mt-8 text-lg">
                <span className="font-semibold">{lead.author}</span>
                <span className="block text-muted-foreground">{lead.role}</span>
              </figcaption>
            </figure>
            <div className="mt-16 grid gap-10 border-t border-border pt-10 md:mt-24 md:grid-cols-3">
              {others.map((r) => (
                <figure key={r.id}>
                  <blockquote className="text-lg leading-relaxed">“{r.quote}”</blockquote>
                  <figcaption className="mt-4 text-sm">
                    <span className="font-semibold">{r.author}</span>
                    <span className="block text-muted-foreground">{r.role}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
            <Link to="/reviews" className="link mt-12 inline-block py-1 font-semibold">
              Read every review
            </Link>
          </div>
        </div>
      </section>

      <section className="wrap band grid gap-14 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-20">
        <div>
          <h2 className="t-title">Start for free.</h2>
          <p className="t-lead mt-5">AI Sight is my course on building your own AI systems. All 14 lectures are on YouTube, with no paid version behind them.</p>
          <Link to="/courses" className="btn btn-line mt-8">
            Open the free course <BtnArrow />
          </Link>
        </div>
        <div className="self-end">
          <h3 className="t-name">I find these every week</h3>
          <p className="mt-3 text-lg leading-relaxed text-muted-foreground">In my companies, with people and in life. I say what I find on camera, one video at a time.</p>
          <a href={SITE.socials.youtube} className="link mt-5 inline-flex items-center gap-1 py-1 font-semibold">
            Watch on YouTube <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
          </a>
        </div>
      </section>

      <section className="wrap pb-24 md:pb-36">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="t-title">Latest writing</h2>
          <Link to="/blog" className="link py-1 font-semibold">
            All posts
          </Link>
        </div>
        <ul className="mt-8 md:mt-12">
          {BLOG_POSTS.slice(0, 3).map((p) => (
            <li key={p.slug} className="border-t border-border last:border-b">
              <Link to={`/blog/${p.slug}`} className="group grid gap-1 py-6 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-10">
                <h3 className="t-name group-hover:underline group-hover:decoration-primary group-hover:decoration-2 group-hover:underline-offset-4">{p.title}</h3>
                <p className="leading-relaxed text-muted-foreground">{p.excerpt}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};

export default Home;

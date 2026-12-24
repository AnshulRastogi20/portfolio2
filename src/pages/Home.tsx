import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { CATALOG, LIVE_CALL, SIGHT_URL, type CatalogEntry } from "@/lib/catalog";
import { SITE } from "@/lib/data";
import { useReviews } from "@/lib/reviews";
import { usePage } from "@/lib/usePage";
import { priceOf } from "@/components/Buy";

/** Popular reading first, then the question he asks under it. His way of seeing, shown instead of claimed. */
const PROBLEMS = [
  { said: "We need more leads.", behind: "Who answered the last ten?" },
  { said: "I'm busy all day.", behind: "Which decision are you putting off?" },
  { said: "This client is difficult.", behind: "What did you never write down?" },
  { said: "It isn't ready to launch.", behind: "Who are you scared to show it to?" },
];

const RUNS = [
  { name: "Socioverse", href: SITE.socials.socioverse, logo: "/media/logo-socioverse.png", shot: "/media/run-socioverse.webp", line: "Takes a stranger from a reel, to a DM, to a sale." },
  { name: "Trikaal", href: "https://www.mytrikaal.in", logo: "/media/logo-trikaal.svg", shot: "/media/run-trikaal.webp", line: "Birth chart readings. Code does the maths, AI does the writing." },
  { name: "Zotoloop", href: "https://www.zotoloop.com", logo: "/media/logo-zotoloop.svg", shot: "/media/run-zotoloop.webp", line: "Finds the leads, writes the first email, follows up." },
  { name: "Lockmeter", href: "https://lockmeter.com", logo: "/media/logo-lockmeter.svg", shot: "/media/run-lockmeter.webp", line: "Shows where your working hours go." },
];

const Behind = () => {
  const [open, setOpen] = useState(0);
  return (
    <section className="cinema">
      <div className="wrap band">
        <h2 className="t-title max-w-[18ch]">What you say, and what I'd ask you next.</h2>
        <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-14">
          <div role="group" aria-label="Choose a problem" className="flex flex-col items-start gap-1">
            {PROBLEMS.map((p, i) => (
              <button
                key={p.said}
                type="button"
                aria-pressed={i === open}
                onClick={() => setOpen(i)}
                className={`min-h-[52px] rounded-full px-5 py-3 text-left text-lg transition-colors ${i === open ? "bg-primary font-semibold text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                {p.said}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="flex min-h-[11rem] flex-col justify-center border-t border-border pt-8 md:min-h-0 md:border-l md:border-t-0 md:pl-14 md:pt-0">
            <p key={open} className="behind font-display text-[clamp(2rem,1.5rem+2.2vw,3.2rem)] font-semibold leading-[1.08]">
              {PROBLEMS[open].behind}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

const Cover = ({ p, className = "" }: { p: CatalogEntry; className?: string }) => (
  <img src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} loading="lazy" decoding="async" className={className} />
);

const Offers = () => {
  const { "one-chat": lead, "ai-product": ai, "reel-factory": reel, "comment-to-customer": comment } = CATALOG;
  return (
    <section id="products" className="wrap band">
      <h2 className="t-title max-w-[20ch]">Take the part you need.</h2>
      <p className="t-lead mt-4">Each one comes from something I built or run. One price, paid once.</p>

      <Link to={lead.path} className="group mt-12 grid overflow-hidden rounded-2xl bg-primary text-primary-foreground md:grid-cols-2">
        <Cover p={lead} className="aspect-[4/3] h-full w-full object-cover md:aspect-auto" />
        <div className="flex flex-col p-7 sm:p-10">
          <p className="font-display text-5xl font-semibold tabular-nums">{priceOf(lead.id)}</p>
          <h3 className="t-title mt-6">{lead.name}</h3>
          <p className="mt-4 max-w-[38ch] text-lg leading-relaxed">{lead.inside}.</p>
          <span className="mt-8 text-lg font-semibold underline decoration-2 underline-offset-[6px] md:mt-auto md:pt-8">See what is inside</span>
        </div>
      </Link>

      <div className="mt-5 grid gap-5 md:grid-cols-6">
        <Link to={ai.path} className="group flex flex-col justify-between gap-9 overflow-hidden rounded-2xl bg-paper px-7 pt-7 sm:px-8 sm:pt-8 md:col-span-3">
          <div>
            <p className="font-display text-3xl font-semibold tabular-nums">{priceOf(ai.id)}</p>
            <h3 className="t-name mt-3">{ai.name}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{ai.line}</p>
          </div>
          <div className="mx-auto h-72 w-[78%] max-w-[340px]">
            <Cover p={ai} className="w-full rounded-t-lg shadow-elegant transition-transform duration-300 group-hover:-translate-y-2" />
          </div>
        </Link>
        <Link to={comment.path} className="group flex flex-col justify-between gap-9 overflow-hidden rounded-2xl bg-paper px-7 pt-7 sm:px-8 sm:pt-8 md:col-span-3">
          <div>
            <p className="font-display text-3xl font-semibold tabular-nums">{priceOf(comment.id)}</p>
            <h3 className="t-name mt-3">{comment.name}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{comment.line}</p>
          </div>
          <div className="mx-auto h-72 w-[78%] max-w-[340px]">
            <Cover p={comment} className="w-full rounded-t-lg shadow-elegant transition-transform duration-300 group-hover:-translate-y-2" />
          </div>
        </Link>
        <Link to={reel.path} className="group grid items-center gap-8 rounded-2xl bg-paper p-7 sm:p-8 md:col-span-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div>
            <p className="font-display text-3xl font-semibold tabular-nums">{priceOf(reel.id)}</p>
            <h3 className="t-name mt-3">{reel.name}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{reel.line}</p>
          </div>
          <Cover p={reel} className="w-full rounded-lg" />
        </Link>
      </div>

      <div className="mt-14 grid gap-10 border-t border-border pt-10 md:grid-cols-2 md:gap-14">
        <div>
          <h3 className="t-name">Do it with me, live</h3>
          <p className="mt-3 max-w-[46ch] leading-relaxed text-muted-foreground">
            {LIVE_CALL.line} {priceOf("live-call")}, one buyer at a time, and Run Your Company From One Chat is included.
          </p>
          <Link to={LIVE_CALL.path} className="link mt-5 inline-block py-1 font-semibold">
            See how the call works
          </Link>
        </div>
        <div>
          <h3 className="t-name">Have it installed in your company</h3>
          <p className="mt-3 max-w-[46ch] leading-relaxed text-muted-foreground">
            SIGHT is the full system I run my own companies on, installed on your server. $4,999, one time.
          </p>
          <a href={SIGHT_URL} className="link mt-5 inline-flex items-center gap-1 py-1 font-semibold">
            See SIGHT <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
};

const Home = () => {
  usePage("/", "Anshul Rastogi: see the problem behind the problem", "I run several businesses on my own. Playbooks, tools and a live setup call for founders, from $15.");
  const reviews = useReviews();
  const lead = reviews.find((r) => r.author === "Norton Wong") ?? reviews[0];
  const others = reviews.filter((r) => ["Ankur Warikoo", "Mradul Sharma", "Utkarsh Bhatia"].includes(r.author));

  return (
    <>
      <section className="wrap grid items-center gap-8 pb-16 pt-8 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-14 md:pb-24 md:pt-14">
        <div>
          <h1 className="t-hero">
            See the problem <span className="focus-pull inline-block">behind the problem.</span>
          </h1>
          <p className="t-lead mt-5 md:mt-7">
            I'm Anshul. I run several businesses on my own, and I sell founders the systems I run them with. From {priceOf("comment-to-customer")}.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3 md:mt-9">
            <a href="#products" className="btn btn-main">
              See the products
            </a>
            <Link to="/about" className="link py-2 font-semibold">
              Who I am
            </Link>
          </div>
        </div>
        <img
          src="/media/anshul-hero.webp"
          srcSet="/media/anshul-hero-560.webp 560w, /media/anshul-hero.webp 864w"
          sizes="(min-width: 768px) 40vw, 100vw"
          alt="Anshul Rastogi at his desk, looking straight at the camera"
          width={864}
          height={1080}
          fetchPriority="high"
          className="aspect-[5/4] w-full rounded-2xl object-cover object-[50%_18%] md:aspect-[4/5]"
        />
      </section>

      <Behind />
      <Offers />

      <section className="bg-paper">
        <div className="wrap band">
          <h2 className="t-title max-w-[22ch]">What I run, on my own.</h2>
          <p className="t-lead mt-4">
            I design them, build them, sell them and answer for them. Every product above comes from this work.
          </p>
          <ul className="-mx-5 mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-12 md:overflow-visible md:px-0 md:pb-0">
            {RUNS.map((r) => (
              <li key={r.name} className="w-[82%] shrink-0 snap-center md:w-auto">
                <a href={r.href} className="group block">
                  <div className="shot aspect-[16/10]">
                    <img src={r.shot} alt={`The ${r.name} home page`} width={1200} height={750} loading="lazy" decoding="async" />
                  </div>
                  <h3 className="t-name mt-5 flex items-center gap-2.5">
                    <img src={r.logo} alt="" width={28} height={28} loading="lazy" className="h-7 w-7 rounded-md object-contain" />
                    {r.name}
                    <ArrowUpRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.75} />
                  </h3>
                  <p className="mt-1.5 text-muted-foreground">{r.line}</p>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-12 max-w-[60ch] leading-relaxed">
            I also run{" "}
            <a href={SITE.socials.upnrunning} className="link font-medium">
              Up N Running
            </a>
            , where I build software and AI systems for other companies.
          </p>
        </div>
      </section>

      <section className="wrap band">
        <h2 className="sr-only">What people say</h2>
        <figure className="max-w-4xl">
          <blockquote className="font-display text-[clamp(1.6rem,1.2rem+1.8vw,2.5rem)] font-semibold leading-[1.18]">“{lead.quote}”</blockquote>
          <figcaption className="mt-6">
            <span className="font-semibold">{lead.author}</span>
            <span className="block text-muted-foreground">{lead.role}</span>
          </figcaption>
        </figure>
        <div className="mt-14 grid gap-10 border-t border-border pt-10 md:grid-cols-3">
          {others.map((r) => (
            <figure key={r.id}>
              <blockquote className="leading-relaxed">“{r.quote}”</blockquote>
              <figcaption className="mt-4 text-sm">
                <span className="font-semibold">{r.author}</span>
                <span className="block text-muted-foreground">{r.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <Link to="/reviews" className="link mt-10 inline-block py-1 font-semibold">
          Read every review
        </Link>
      </section>

      <section className="wrap">
        <div className="band grid gap-10 border-t border-border md:grid-cols-2 md:gap-14">
          <div>
            <h2 className="t-title">Start for free.</h2>
            <p className="t-lead mt-4">
              AI Sight is my course on building your own AI systems. All 14 lectures are on YouTube, with no paid version behind them.
            </p>
            <Link to="/courses" className="btn btn-line mt-7">
              Open the free course
            </Link>
          </div>
          <div className="md:pt-2">
            <h3 className="t-name">I find these every week</h3>
            <p className="mt-3 max-w-[46ch] leading-relaxed text-muted-foreground">
              In my companies, with people and in life. I say what I find on camera, one video at a time.
            </p>
            <a href={SITE.socials.youtube} className="link mt-5 inline-flex items-center gap-1 py-1 font-semibold">
              Watch on YouTube <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;

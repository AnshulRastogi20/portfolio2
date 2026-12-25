import { Link } from "react-router-dom";
import profilePhoto from "@/assets/profile.webp";
import { PageTop } from "@/components/PageParts";
import { SITE } from "@/lib/data";
import { usePage } from "@/lib/usePage";

/**
 * The resume as a page, from the CV he keeps up to date (Dec 2026). It replaces a PDF that still claimed recurring income. "Save as PDF"
 * prints this page; the print rules are in index.css.
 */
const ROLES: { name: string; role: string; when: string; url: string; points: string[] }[] = [
  {
    name: "Socioverse",
    role: "Founder and engineer",
    when: "Dec 2025 to now",
    url: "https://www.socioverse.io",
    points: [
      "Launched a multi-tenant SaaS on Meta's official APIs, built solo.",
      "Built the Emotional DNA Engine, which extracts what makes content work and rewrites it in a brand's voice.",
      "Chained ideation, scripting, scheduling and DMs into one agent run.",
      "Built a public REST API and an MCP server for Claude, ChatGPT and Cursor.",
      "Own the SEO: comparison pages, free tools and a blog.",
    ],
  },
  {
    name: "Trikaal",
    role: "Founder, solo",
    when: "2026 to now",
    url: "https://www.mytrikaal.in",
    points: [
      "Built and run solo, from code to ads to support.",
      "Built an in-house calculation engine on NASA data, replacing a licensed library. The AI writes from computed facts and never does the maths.",
      "Meta ads with server-side conversion tracking.",
      "Designed the pricing ladder, with a free preview as the first step.",
    ],
  },
  {
    name: "BunkToBrains",
    role: "Co-founder",
    when: "2025 to now",
    url: "https://www.bunktobrains.com",
    points: ["Co-built an EdTech platform with 5,000+ students.", "Built an anti-piracy PDF engine: encrypted files stream into browser memory, never to disk.", "Next.js SEO, and the recorded-course side of the platform."],
  },
  {
    name: "Up N Running",
    role: "Founder",
    when: "2025 to now",
    url: "https://www.upnrunning.in",
    points: ["Ran sales, scoping, pricing and delivery on my own.", "Shipped AI automation for three clients between June 2025 and June 2026.", "Now builds software for other companies and installs SIGHT, the system I run my own companies on."],
  },
  {
    name: "DJKC Studios",
    role: "Video editor",
    when: "2023 to 2024",
    url: "https://www.youtube.com/watch?v=I7knjeTSIls&t=2s",
    points: ["Around ten months of story-driven edits and sound design for a YouTube channel."],
  },
];

const SKILLS: [string, string][] = [
  ["AI", "LLM apps, RAG, multi-agent workflows, hallucination control, Claude, Gemini, MCP, n8n"],
  ["Engineering", "Python, FastAPI, TypeScript, Java, SQL, React, Next.js, Supabase, PostgreSQL, Docker, AWS"],
  ["Growth", "SEO, Search Console, Meta ads, Conversions API, pricing and funnels"],
  ["Business", "Proposals and pricing, stakeholder communication, roadmap and go to market, vendor management"],
];

const Resume = () => {
  usePage("/resume");
  return (
    <>
      <PageTop
        tone="on-amber"
        title="The resume."
        aside={<img src={profilePhoto} alt="Anshul Rastogi" width={800} height={800} fetchPriority="high" className="no-print mx-auto w-full max-w-[320px] rounded-[1.75rem]" />}
        lead={<p>Founder and AI engineer who builds, ships and sells products end to end: engineering, pricing, SEO, paid ads and operations.</p>}>
        <div className="no-print mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
          <button type="button" onClick={() => window.print()} className="btn btn-main">
            Save as PDF
          </button>
          <Link to="/contact" className="link py-2 font-semibold">
            Ask me about it
          </Link>
        </div>
      </PageTop>

      <section className="wrap band">
        <h2 className="t-title">Experience</h2>
        <div className="mt-10 md:mt-14">
          {ROLES.map((r) => (
            <article key={r.name} className="grid gap-4 border-t border-border py-9 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-10">
              <div>
                <h3 className="t-name">
                  <a href={r.url} className="link">
                    {r.name}
                  </a>
                </h3>
                <p className="mt-2">{r.role}</p>
                <p className="text-muted-foreground">{r.when}</p>
              </div>
              <ul className="list-disc space-y-2 pl-5 leading-relaxed">
                {r.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mt-16 grid gap-14 md:grid-cols-2">
          <div>
            <h2 className="t-title">Skills</h2>
            <dl className="mt-7 space-y-5">
              {SKILLS.map(([t, d]) => (
                <div key={t}>
                  <dt className="font-semibold">{t}</dt>
                  <dd className="mt-0.5 leading-relaxed text-muted-foreground">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="t-title">Education</h2>
            <dl className="mt-7 space-y-5">
              <div>
                <dt className="font-semibold">B.Tech, AI and ML</dt>
                <dd className="mt-0.5 leading-relaxed text-muted-foreground">Vivekananda Institute of Professional Studies, Delhi. 2023 to 2027.</dd>
              </div>
              <div>
                <dt className="font-semibold">CBSE, Class XII 94%</dt>
                <dd className="mt-0.5 leading-relaxed text-muted-foreground">Arwachin International School, Delhi. 2021 to 2023.</dd>
              </div>
            </dl>
            <p className="mt-8 leading-relaxed">
              Vice President of the Career Development Cell at VIPS, second prize at Hack-KRMU 4.0, and a former district chess champion.{" "}
              <Link to="/achievements" className="link font-semibold">
                Awards and certificates
              </Link>
            </p>
          </div>
        </div>
        <p className="mt-16 border-t border-border pt-8 leading-relaxed">
          {SITE.location}.{" "}
          <a href={`mailto:${SITE.email}`} className="link">
            {SITE.email}
          </a>
          ,{" "}
          <a href={SITE.socials.github} className="link">
            GitHub
          </a>
          ,{" "}
          <a href={SITE.socials.linkedin} className="link">
            LinkedIn
          </a>
        </p>
      </section>
    </>
  );
};

export default Resume;

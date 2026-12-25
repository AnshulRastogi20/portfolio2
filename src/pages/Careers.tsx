import { PageTop } from "@/components/PageParts";
import { BtnArrow } from "@/components/motion";
import { usePage } from "@/lib/usePage";

/** The first three roles, kept as they were written. They are closed: today's openings are on upnrunning.in. */
const ROLES = [
  {
    title: "The Growth Lead",
    subtitle: "Marketing & Sales Intern",
    location: "Remote, Commission-Based",
    desc: "This is not a 'post and pray' marketing role. This is a Hunter role. You will learn the exact Cold Outreach Systems used by top B2B agencies. Your goal: Identify high-ticket creators, engage them, and set up the sale.",
    requirements: [
      "Prospecting: Find 20+ 'High-Intent' leads daily on Instagram & LinkedIn",
      "Outreach: Execute personalized DMs and emails using proven scripts",
      "Pipeline Management: Maintain a clean CRM of warm leads",
      "Market Intelligence: Report on which hooks/angles get the best replies",
      "Excellent written English. No chat-speak.",
      "Ability to commit to 1 hour of focused deep work daily",
    ],
    benefits: [
      "20% revenue share for every deal you close, for 1 year straight",
      "Sales mentorship from the Founder: B2B prospecting, objection handling, closing",
      "Official Internship Certificate & Performance-Based LOR",
      "Founding Member Status with a real SaaS product launch",
    ],
  },
  {
    title: "The Brand Lead",
    subtitle: "Design & Editing Intern",
    location: "Remote, Portfolio-Building",
    desc: "You are the visual voice of Socioverse. We don't want 'corporate' designs; we want scroll-stopping content. Your job: take technical features and turn them into memes, carousels, or Reels that make people say, 'I need this.'",
    requirements: [
      "Design high-quality LinkedIn Carousels and Instagram Posts",
      "Turn raw screen recordings into fast-paced, high-retention Reels/Shorts",
      "Ensure visual identity remains consistent across all channels",
      "Create click-worthy thumbnails and covers",
      "Fast with Canva, CapCut, and AI Image Generators",
      "Autonomous, no micromanaging on font choices or alignment",
    ],
    benefits: [
      "Free access to Canva Pro, CapCut Pro, and AI Image Generators",
      "Real software brand portfolio, not a mock project",
      "Mentorship on branding psychology and marketing hooks",
      "Official Internship Certificate & Performance-Based LOR",
      "20% passive income for referred users",
    ],
  },
  {
    title: "The Tech Lead",
    subtitle: "Developer & QA Intern",
    location: "Remote, Production Experience",
    desc: "You are the Guardian of the Codebase. We ship fast. Your job: catch what we miss. This requires high integrity and a hacker mindset, trying to break the app before our users do.",
    requirements: [
      "End-to-End Testing: daily 'Happy Path' testing",
      "Bug Smashing: identify, document, and fix UI/UX bugs",
      "Edge Case Hunting: stress-test AI prompts and file uploads",
      "Suggest front-end optimizations",
      "Familiarity with React, Next.js, and Git",
      "Must be willing to sign an NDA",
    ],
    benefits: [
      "Code reviews by the Founder. Learn clean architecture patterns",
      "Write code that ships to real users",
      "Real-world debugging: LLM hallucinations & API limits",
      "Official Internship Certificate & Performance-Based LOR",
      "20% commission for referrals",
    ],
  },
];

const TRAYS = ["bg-[#FBE7B8]", "bg-[#F1DCE7]", "bg-[#CFE6E2]"];

const Careers = () => {
  usePage("/careers");
  return (
    <>
      <PageTop tone="on-plum" title="Work" behind="with me." lead={<p>These are not mock internships. You ship real code, close real deals, and build real brands. What is open today is on the Up N Running careers page.</p>}>
        <a href="https://www.upnrunning.in/careers" className="btn btn-main mt-8">
          See the open roles <BtnArrow />
        </a>
      </PageTop>

      <section className="wrap band">
        <h2 className="t-title">The first three roles</h2>
        <p className="t-lead mt-5">These were for Socioverse and Up N Running. They are closed now, and kept here so you can see how I write a job.</p>
        <div className="mt-10 space-y-5 md:mt-14">
          {ROLES.map((r, i) => (
            <article key={r.title} className={`panel p-7 sm:p-10 lg:p-14 ${TRAYS[i]}`}>
              <h3 className="t-title !text-[clamp(1.7rem,1.3rem+1.4vw,2.4rem)]">{r.title}</h3>
              <p className="mt-2 text-foreground/70">
                {r.subtitle}. {r.location}.
              </p>
              <p className="mt-5 max-w-[66ch] text-lg leading-relaxed">{r.desc}</p>
              <div className="mt-8 grid gap-8 md:grid-cols-2 md:gap-14">
                {([["What you'd do", r.requirements], ["What you got", r.benefits]] as const).map(([t, list]) => (
                  <div key={t}>
                    <h4 className="text-lg">{t}</h4>
                    <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-foreground/80">
                      {list.map((l) => (
                        <li key={l}>{l}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
};

export default Careers;

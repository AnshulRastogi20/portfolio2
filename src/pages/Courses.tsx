import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Play } from "lucide-react";
import { Answer } from "@/components/Answer";
import { PageTop } from "@/components/PageParts";
import { BtnArrow } from "@/components/motion";
import { useLiveFetch } from "@/hooks/useLiveFetch";
import { COURSE } from "@/lib/data";
import { usePage } from "@/lib/usePage";

/** Added in /admin. Empty today; any course switched on there appears under the lectures. */
interface Course {
  id: string;
  title: string;
  summary: string | null;
  external_link: string | null;
  price: string | null;
  bullets: string[] | null;
}

const Courses = () => {
  usePage("/courses");
  const [courses, setCourses] = useState<Course[]>([]);
  useLiveFetch(async (isActive) => {
    const { supabase } = await import("@/integrations/supabase/client");
    const { data } = await supabase.from("courses").select("*").eq("active", true).order("display_order");
    if (isActive() && data) setCourses(data as Course[]);
  });

  return (
    <>
      <PageTop
        tone="on-teal"
        title={`${COURSE.lectures} lectures.`}
        behind="Free, and I mean free."
        lead={
          <>
            <p>{COURSE.blurb}</p>
            <p>AI Sight takes you from what the words mean to your own working AI systems, with real jobs as the examples and no code to start with. {COURSE.runtime} of it, in plain language.</p>
            <p>If you have not started with AI yet, this is a fine place to start. You are not behind, and nothing here is written to make you feel like you are.</p>
          </>
        }
      >
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
          <a href={COURSE.full} className="btn btn-main">
            Watch the full course <BtnArrow />
          </a>
          <Link to="/workbook" className="link py-2 font-semibold">
            Get the free workbook
          </Link>
        </div>
      </PageTop>

      <Answer path="/courses" />

      <section id="lectures" className="wrap band">
        <h2 className="t-title">Or one lecture at a time</h2>
        <p className="t-lead mt-5">In the order they came out, from {COURSE.window}.</p>
        <ol className="mt-10 grid gap-x-14 md:mt-14 md:grid-cols-2">
          {COURSE.videos.map(([id, length, title]) => (
            <li key={id} className="border-t border-border">
              <a href={`https://www.youtube.com/watch?v=${id}`} className="group flex items-center gap-5 py-5">
                <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-paper transition-colors duration-300 group-hover:bg-primary">
                  <Play className="h-4 w-4 translate-x-px" fill="currentColor" strokeWidth={0} />
                </span>
                <span className="flex-1 text-lg font-medium leading-snug">{title}</span>
                <span className="shrink-0 tabular-nums text-muted-foreground">{length}</span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className="px-2 pb-2 sm:px-3 sm:pb-3">
        <div className="panel bg-[#FBE7B8]">
          <div className="wrap band grid gap-10 md:grid-cols-2 md:gap-16">
            <h2 className="t-title max-w-[16ch]">There is a workbook that goes with it.</h2>
            <div>
              <p className="text-lg leading-relaxed text-foreground/80">
                One PDF, one section per lecture, with every prompt and command in a form you can copy instead of squinting at a video. It is free too.
              </p>
              <Link to="/workbook" className="btn btn-line mt-8">
                Get the workbook <BtnArrow />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {courses.length > 0 && (
        <section className="wrap band">
          <h2 className="t-title">More courses</h2>
          <ul className="mt-10 grid gap-5 md:grid-cols-2">
            {courses.map((c) => (
              <li key={c.id} className="panel bg-paper p-7 sm:p-10">
                <h3 className="t-name">{c.title}</h3>
                {c.summary && <p className="mt-3 leading-relaxed text-muted-foreground">{c.summary}</p>}
                <ul className="mt-4 list-disc space-y-1.5 pl-5">
                  {(c.bullets ?? []).map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                {c.price && <p className="mt-5 font-semibold">{c.price}</p>}
                {c.external_link && (
                  <a href={c.external_link} className="link mt-4 inline-flex items-center gap-1 py-1 font-semibold">
                    View course <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
};

export default Courses;

import { Link } from "react-router-dom";
import { ANSWERS } from "@/lib/answers";

/** The page's question and its short answer, first thing under the opening panel. The words are in lib/answers.ts. */
export const Answer = ({ path, narrow }: { path: string; narrow?: boolean }) => {
  const a = ANSWERS[path];
  if (!a) return null;
  const link = "link mt-5 inline-block py-1 font-semibold";
  return (
    <section data-answer className={narrow ? "mb-12 border-b border-border pb-12" : "wrap grid gap-5 pt-20 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14 md:pt-28"}>
      <h2 className="t-name">{a.question}</h2>
      <div className={narrow ? "mt-4" : ""}>
        <p className="max-w-[60ch] text-lg leading-relaxed md:text-xl md:leading-relaxed">{a.answer}</p>
        {a.next.to.startsWith("#") ? (
          <a href={a.next.to} className={link}>
            {a.next.label}
          </a>
        ) : (
          <Link to={a.next.to} className={link}>
            {a.next.label}
          </Link>
        )}
      </div>
    </section>
  );
};

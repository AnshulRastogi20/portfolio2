import { Link } from "react-router-dom";
import { SITE } from "@/lib/data";
import { usePage } from "@/lib/usePage";

/**
 * This page does not unsubscribe anybody itself, and says so. Socioverse sends the emails and owns the list, and each email carries the
 * one-click link that works. A button here that looked real and did nothing would be worse. No navbar, no signup, no pitch.
 */
const Unsubscribe = () => {
  usePage("/unsubscribe");
  return (
    <section className="p-2 sm:p-3">
      <div className="panel on-morning grid min-h-[calc(100svh-1.5rem)] items-center">
        <div className="mx-auto max-w-[44rem] px-5 py-16 sm:px-10">
          <h1 className="t-hero !text-[clamp(2.4rem,1.7rem+3vw,4rem)]">Getting off the list.</h1>
          <div className="mt-7 space-y-5 text-lg leading-relaxed">
            <p>
              Every email I send has an unsubscribe link at the bottom, and most mail clients also show an unsubscribe button at the top.
              Either one works on its own, immediately, without you logging in to anything.
            </p>
            <p>
              If you cannot find the email, or the link does not work, mail me at{" "}
              <a href={`mailto:${SITE.email}`} className="font-semibold underline underline-offset-4">
                {SITE.email}
              </a>{" "}
              and I will take you off by hand. You should not have to fight a website to stop getting email from it.
            </p>
            <p className="text-muted-foreground">
              Worth saying: the course is free on YouTube and the workbook link keeps working. None of that needed an email address anyway.
            </p>
          </div>
          <Link to="/" className="btn btn-line mt-9">
            Back to the site
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Unsubscribe;

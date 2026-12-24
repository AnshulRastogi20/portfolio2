import { Link } from "react-router-dom";
import { PageTop } from "@/components/PageParts";
import { SignupForm } from "@/components/SignupForm";
import { BLOG_POSTS } from "@/lib/posts";
import { usePage } from "@/lib/usePage";

const INSIDE = [
  ["What I'm building", "Whatever I am actually working on that week, in one of my companies."],
  ["What broke", "When something I built falls over, that goes in too. It is usually the more useful half."],
  ["The problem behind it", "What looked like the problem, and what it turned out to be."],
];

/** The list is new and has sent nothing yet. The page says so, and shows no subscriber count, because there is nothing to count. */
const Newsletter = () => {
  usePage("/newsletter");
  return (
    <>
      <PageTop
        tone="on-teal"
        title="What I'm building,"
        behind="and what broke."
        lead={
          <>
            <p>One email a week at most.</p>
            <p>Being straight with you: this list is new and I have not sent an issue yet. You would be early rather than joining a crowd.</p>
          </>
        }
      >
        <div className="mt-8 max-w-xl">
          <SignupForm ctaLabel="Sign me up" />
          <Link to="/privacy" className="link mt-3 inline-block py-1 text-sm">
            What I do with your email
          </Link>
        </div>
      </PageTop>

      <section className="wrap band">
        <h2 className="t-title">What's in it</h2>
        <dl className="mt-10 grid gap-10 md:mt-14 md:grid-cols-3">
          {INSIDE.map(([t, d]) => (
            <div key={t} className="border-t-2 border-primary pt-5">
              <dt className="t-name font-display font-semibold">{t}</dt>
              <dd className="mt-2 text-lg leading-relaxed text-muted-foreground">{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-paper">
        <div className="wrap band">
          <h2 className="t-title">Until then, the blog.</h2>
          <p className="t-lead mt-5">These are posts, not back issues. There are no back issues yet. They are the closest thing to a sample of how I write.</p>
          <ul className="mt-10">
            {BLOG_POSTS.map((p) => (
              <li key={p.slug} className="border-t border-border last:border-b">
                <Link to={`/blog/${p.slug}`} className="flex flex-col gap-1 py-5 hover:underline hover:decoration-primary hover:decoration-2 hover:underline-offset-4 md:flex-row md:items-baseline md:justify-between md:gap-8">
                  <span className="text-xl font-medium">{p.title}</span>
                  <span className="shrink-0 text-muted-foreground">{p.readTime}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
};

export default Newsletter;

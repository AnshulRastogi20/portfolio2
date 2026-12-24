import { Link } from "react-router-dom";
import { PageTop } from "@/components/PageParts";
import { Rise } from "@/components/motion";
import { useReviews } from "@/lib/reviews";
import { usePage } from "@/lib/usePage";

const TONES = ["bg-[#FBE7B8]", "bg-[#CFE6E2]", "on-plum", "on-teal", "bg-[#F1DCE7]", "bg-[#E4E7E1]"];

const Reviews = () => {
  usePage("/reviews");
  const reviews = useReviews();
  return (
    <>
      <PageTop tone="on-night" title="People I've" behind="worked with." lead={<p>In their words, exactly as they said them. Every review has its own page, so you can share it.</p>} />

      <section className="wrap band">
        <ul className="columns-1 gap-5 md:columns-2">
          {reviews.map((r, i) => (
            <li key={r.id} className="mb-5 break-inside-avoid">
              <Rise>
                <Link to={`/reviews/${r.id}`} className={`panel group block p-7 sm:p-10 ${TONES[i % TONES.length]}`}>
                  <blockquote className={`font-display font-semibold leading-[1.18] ${r.quote.length < 60 ? "text-[clamp(1.9rem,1.4rem+1.9vw,3rem)]" : "text-[clamp(1.35rem,1.15rem+0.8vw,1.8rem)]"}`}>“{r.quote}”</blockquote>
                  <span className="mt-8 flex items-center gap-4">
                    {r.photo_url && <img src={r.photo_url} alt="" width={48} height={48} loading="lazy" className="h-12 w-12 rounded-full object-cover" />}
                    <span>
                      <span className="block font-semibold">{r.author}</span>
                      <span className="block opacity-75">{r.role}</span>
                    </span>
                  </span>
                  <span className="mt-6 inline-block font-semibold underline decoration-2 underline-offset-[6px]">{r.video_url ? "Watch it" : "Open"}</span>
                </Link>
              </Rise>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};

export default Reviews;

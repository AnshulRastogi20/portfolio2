import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { BtnArrow } from "@/components/motion";
import { useReviews } from "@/lib/reviews";
import { usePage } from "@/lib/usePage";
import NotFound from "./NotFound";

/** A YouTube or Vimeo address as its player, anything else as a plain video file. */
export const toEmbed = (url: string): { frame: boolean; tall: boolean; src: string } => {
  try {
    const u = new URL(url);
    const last = u.pathname.split("/").filter(Boolean).pop();
    if (/(^|\.)youtube\.com$|(^|\.)youtu\.be$/.test(u.hostname)) return { frame: true, tall: u.pathname.startsWith("/shorts/"), src: `https://www.youtube.com/embed/${u.searchParams.get("v") ?? last}` };
    if (/(^|\.)vimeo\.com$/.test(u.hostname)) return { frame: true, tall: false, src: `https://player.vimeo.com/video/${last}` };
  } catch {
    // Not an address. Shown as a file, which fails in plain sight.
  }
  return { frame: false, tall: false, src: url };
};

/** The older links used the person's name: /reviews/ankur-warikoo. They still open. */
const nameSlug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "-");

const ReviewDetail = () => {
  const { id = "" } = useParams();
  const reviews = useReviews();
  const review = reviews.find((r) => r.id === id || nameSlug(r.author) === id);
  usePage(`/reviews/${id}`, review && { title: `${review.author} on Anshul | Sight of Anshul`, description: `“${review.quote}”` });
  if (!review) return <NotFound />;

  const film = review.video_url ? toEmbed(review.video_url) : null;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link. Copy it from the address bar.");
    }
  };

  return (
    <section className="p-2 sm:p-3">
      <div className="panel on-plum">
        <div className={`mx-auto grid max-w-[1320px] gap-12 px-5 pb-14 pt-32 sm:px-10 md:min-h-[44rem] md:items-center md:pb-20 md:pt-40 lg:px-16 ${film ? "md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]" : ""}`}>
          <figure>
            <h1 className="sr-only">{review.author} on Anshul</h1>
            <Link to="/reviews" className="link py-1 font-semibold">
              All reviews
            </Link>
            <blockquote className="mt-8 max-w-[26ch] font-display text-[clamp(2rem,1.3rem+3vw,4rem)] font-semibold leading-[1.08]">“{review.quote}”</blockquote>
            <figcaption className="mt-10 flex items-center gap-5 text-lg">
              {review.photo_url && <img src={review.photo_url} alt="" width={64} height={64} className="h-16 w-16 rounded-full object-cover" />}
              <span>
                <span className="block font-semibold">{review.author}</span>
                <span className="block text-muted-foreground">{review.role}</span>
              </span>
            </figcaption>
            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Link to="/products" className="btn btn-main">
                See the products <BtnArrow />
              </Link>
              <button type="button" onClick={copy} className="link py-2 font-semibold">
                Copy the link
              </button>
              {review.link && (
                <a href={review.link} className="link py-2 font-semibold">
                  Where it was first posted
                </a>
              )}
            </div>
          </figure>
          {film && (
            <div className={`tray mx-auto w-full ${film.tall ? "max-w-[320px]" : ""}`}>
              <div className={`shot bg-black ${film.tall ? "aspect-[9/16]" : "aspect-video"}`}>
                {film.frame ? (
                  <iframe src={film.src} title={`${review.author}, the video`} loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen className="h-full w-full border-0" />
                ) : (
                  <video src={film.src} controls playsInline className="h-full w-full" />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ReviewDetail;

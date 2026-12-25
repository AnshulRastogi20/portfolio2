import { useEffect, useState } from "react";
import list from "../content/reviews.json";
import { plain } from "./plain";

export interface Review {
  id: string;
  quote: string;
  author: string;
  role: string | null;
  link: string | null;
  photo_url: string | null;
  video_url: string | null;
  featured?: boolean;
}

/**
 * The reviews that were in the `testimonials` table when the site was built (scripts/pull-content.mjs), so the page is complete before any
 * request. /admin edits the table; useReviews() then shows the newer rows. No ratings or counts: nobody ever gave one.
 */
export const REVIEWS: Review[] = (list as Review[]).map((r) => ({ ...r, quote: plain(r.quote) }));

/** The older links used the person's name: /reviews/ankur-warikoo. They still open. */
export const nameSlug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "-");

export function useReviews(): Review[] {
  const [reviews, setReviews] = useState(REVIEWS);
  useEffect(() => {
    let gone = false;
    void (async () => {
      try {
        const { supabase } = await import("@/integrations/supabase/client");
        const { data } = await supabase
          .from("testimonials")
          .select("id, quote, author, role, link, photo_url, video_url, featured")
          .order("display_order");
        if (!gone && data?.length) setReviews((data as Review[]).map((r) => ({ ...r, quote: plain(r.quote) })));
      } catch {
        // The copy above stands.
      }
    })();
    return () => {
      gone = true;
    };
  }, []);
  return reviews;
}

import { useEffect, useState } from "react";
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
 * The reviews as they are in the `testimonials` table (read 24 Dec 2026), word for word, so the page is complete before any request.
 * /admin edits the table; useReviews() then shows the newer rows. No ratings or counts: nobody ever gave one.
 */
export const REVIEWS: Review[] = [
  { id: "94f2cff1-404b-4b08-bb5e-4e8dd4693c96", quote: "Socioverse looks quite cool.", author: "Ankur Warikoo", role: "Entrepreneur, Content Creator & Author · 3M+ followers", link: null, photo_url: null, video_url: null, featured: true },
  { id: "2a276edd-0ad2-444a-885a-f3f1d500adb2", quote: "Socioverse is sick.", author: "Mradul Sharma", role: "Founder, Akima Films", link: null, photo_url: null, video_url: null, featured: true },
  { id: "7221ea21-814e-407e-9fca-4d8ce89e053e", quote: "He exceeded every expectation and delivered work that was more polished, disciplined, and thoughtful than many senior developers I have worked with.", author: "Norton Wong", role: "Founder, Alveek AI & Flow", link: "https://www.upnrunning.in/reviews", photo_url: null, video_url: null, featured: true },
  { id: "268d74ce-dada-488b-8d79-70d5ba083581", quote: "I told him what my vision was and he made it into a reality within 24 hours - his speed and explanations are insane.", author: "Rohit Iyyer", role: "Founder, Clients Forge", link: "https://www.upnrunning.in/reviews", photo_url: null, video_url: "https://www.youtube.com/shorts/Y5Vcfa5hk7E", featured: true },
  { id: "0d5fe678-a945-4745-89e9-747bbb678de4", quote: "Anshul is fully immersed in the project - once we sit down, it's all in or nothing, no middle ground.", author: "Karan Bhadauria", role: "Founder, DJKC Studios", link: "https://www.upnrunning.in/reviews", photo_url: "/assets/karan.jpg", video_url: null, featured: true },
  { id: "941c119e-85e1-4d63-a71e-26223ba82e8b", quote: "Anshul is exceptionally talented at understanding the project demand and quickly delivering it.", author: "Utkarsh Bhatia", role: "Founder, DJKC Studios", link: "https://www.upnrunning.in/reviews", photo_url: "/assets/utkarsh.jpg", video_url: null, featured: true },
];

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

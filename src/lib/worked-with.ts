import type { Review } from "./reviews";

/*
  The running strip on the home page: companies Anshul has worked with, and what to highlight in each review. Same names, groups and lines as
  upnrunning.in/sight (its src/data/worked-with.ts), which he approved on 31 Dec 2026.

  Owner, 31 Dec 2026: "add a running strip of all the logos and reviews and everything that we have worked with". Rules that stay:
  - these are companies he worked with. Never say or hint that one bought a product on this site, or SIGHT.
  - no results and no numbers for anyone, and nothing that says Richa's following grew because of us.
  - EY was an unpaid demo that was not accepted: never "client", "delivered", "live" or "used by". Plain words, no EY logo.
  - Vishalaakshi: the website is live, the exhibits are in delivery. Never say the exhibits are installed. Its logo stands on the panel as it
    is: the dark one on light, no plate, no crop, no recolour.
  - DJKC Studios is co-owned, so it says Venture partner wherever it is named.
  - official logos only, never redrawn. No `logo` means none exists that we know of: the name is set in the site's own type.

  Where the files in public/media/worked-with come from: Ramada, the hotel's own file. Vishalaakshi, its official logo of 24 Dec 2026.
  DJKC, the picture of its YouTube channel. Alveek, alveek.com. Richa, the portrait on her own site. Sai Clinic, saiclinic.health.
  HamSabKaDoctor, hamsabkadoctor.com. OPS Academy, opsacademy.in. Rohit and Mradul, a frame of each one's own video review.
*/

export type Company = {
  name: string;
  /** What was made for them, or with them. */
  work: string;
  /** `plate`: needs a white label behind it. `round`: shown as a circle. `solid`: has its own background, so it gets
   * soft corners. `spell`: the picture does not say the name, so it stands beside it. */
  logo?: { src: string; w: number; h: number; plate?: boolean; round?: boolean; solid?: boolean; spell?: boolean };
  partner?: boolean;
};

export type Group = { title: string; tone: string; companies: Company[] };

const dir = "/media/worked-with";

export const GROUPS: Group[] = [
  {
    title: "Hotels",
    tone: "on-morning",
    companies: [{ name: "Ramada by Wyndham, Ghaziabad", work: "Website for a four-star hotel", logo: { src: `${dir}/ramada.webp`, w: 355, h: 124 } }],
  },
  {
    title: "Museum design",
    tone: "on-noon",
    companies: [{ name: "Vishalaakshi Consultants", work: "Website and museum exhibits", logo: { src: `${dir}/vishalaakshi.webp`, w: 1126, h: 192 } }],
  },
  {
    title: "Studios and agencies",
    tone: "on-amber",
    companies: [
      { name: "Akima Films", work: "Klipma, a marketplace for video clippers" },
      { name: "DJKC Studios", work: "Animated stories for YouTube", logo: { src: `${dir}/djkc.webp`, w: 192, h: 192, round: true, spell: true }, partner: true },
      { name: "Clients Forge", work: "Instagram content system" },
      { name: "Alveek AI & Flow", work: "Clinic booking and reminders", logo: { src: `${dir}/alveek.webp`, w: 500, h: 105, plate: true } },
    ],
  },
  {
    title: "Coaching and consultants",
    tone: "on-teal",
    companies: [{ name: "Richa, Business English Coach", work: "Website and book cover, @richienglishh", logo: { src: `${dir}/richa.webp`, w: 192, h: 192, round: true, spell: true } }],
  },
  {
    title: "Clinics and doctors",
    tone: "bg-[#F1DCE7]",
    companies: [
      { name: "Sai Clinic", work: "Website and online booking", logo: { src: `${dir}/sai-clinic.webp`, w: 192, h: 192, solid: true } },
      { name: "HamSabKaDoctor", work: "Meta ads", logo: { src: `${dir}/hamsabkadoctor.webp`, w: 562, h: 192, solid: true } },
      { name: "OPS Academy", work: "Website and online courses", logo: { src: `${dir}/ops-academy.webp`, w: 180, h: 180, solid: true, spell: true } },
    ],
  },
  {
    title: "Consulting firms",
    tone: "on-night",
    companies: [{ name: "EY (Big 4)", work: "Vendor management software demo" }],
  },
];

/**
 * For each review in the database: what it is about, the words to highlight (a test checks they are in the quote) and a face when the
 * database has none. A review without an entry here still runs, with nothing highlighted.
 */
const NOTES: Record<string, { about: string; key: string; face?: string }> = {
  "7221ea21-814e-407e-9fca-4d8ce89e053e": { about: "On the clinic booking system", key: "more polished, disciplined, and thoughtful than many senior developers" },
  "268d74ce-dada-488b-8d79-70d5ba083581": { about: "On the Instagram content system", key: "made it into a reality within 24 hours", face: `${dir}/rohit-iyyer.webp` },
  "0d5fe678-a945-4745-89e9-747bbb678de4": { about: "On our work at DJKC Studios", key: "all in or nothing" },
  "941c119e-85e1-4d63-a71e-26223ba82e8b": { about: "On our work at DJKC Studios", key: "exceptionally talented at understanding the project demand" },
  "94f2cff1-404b-4b08-bb5e-4e8dd4693c96": { about: "On Socioverse, an app I built", key: "looks quite cool" },
  "2a276edd-0ad2-444a-885a-f3f1d500adb2": { about: "On Socioverse, an app I built", key: "is sick", face: `${dir}/mradul-sharma.webp` },
};

/** A review with its quote cut around the key words, so they can be set stronger without changing a letter. */
export function withNotes(r: Review) {
  const note = NOTES[r.id];
  const at = note ? r.quote.indexOf(note.key) : -1;
  return {
    ...r,
    about: note?.about,
    face: r.photo_url ?? note?.face,
    partner: /DJKC Studios/.test(r.role ?? ""),
    parts: (at < 0 ? [r.quote, "", ""] : [r.quote.slice(0, at), note.key, r.quote.slice(at + note.key.length)]) as [string, string, string],
  };
}

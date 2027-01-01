import type { Review } from "./reviews";

/*
  The running strip on the home page: companies Anshul has worked with, and what to highlight in each review. upnrunning.in/sight has
  the same names and groups (its src/data/worked-with.ts): change both.

  Owner, 31 Dec 2026: "add a running strip of all the logos and reviews and everything that we have worked with". Rules that stay:
  - no line says what work was done for a company (owner, 1 Jan 2027: "it is not significant and it is not solving the purpose of putting them
    there"). Names, logos and group headings only.
  - short and wrapped (owner, 1 Jan 2027: "it should be a little bit shorter ... the text should be wrapped"), and every panel of one company
    has the same width ("try to have a similar width"). Alveek is not in one panel with DJKC Studios, nor is Akima Films, which is a content
    agency; Vishalaakshi's heading is "Top museum makers" (all his words of 1 Jan 2027). Richa is the photo and the Instagram name under "Coaches and consultants", never "Richa, Business English Coach".
  - these are companies he worked with. Never say or hint that one bought a product on this site, or SIGHT.
  - no results and no numbers for anyone, and nothing that says Richa's following grew because of us.
  - EY was an unpaid demo that was not accepted: never "client", "delivered" or "used by", only worked with. Its official logo, with the name
    "EY (Big 4)" (owner, 1 Jan 2027: "use the logo of EY").
  - Vishalaakshi: its logo stands on the panel as it is, the dark one on light, no plate, no crop, no recolour.
  - DJKC Studios is co-owned, so it says Venture partner wherever it is named.
  - official logos only, never redrawn. No `logo` means none exists that we know of: the name is set in the site's own type.

  Where the files in public/media/worked-with come from: Ramada, the hotel's own file. Vishalaakshi, its official logo of 24 Dec 2026.
  DJKC, the picture of its YouTube channel. Alveek, alveek.com. Richa, the portrait on her own site. Sai Clinic, saiclinic.health.
  HamSabKaDoctor, hamsabkadoctor.com. OPS Academy, opsacademy.in. Rohit and Mradul, a frame of each one's own video review.
  EY, its version for black from ey.com (ey-logo-black.png), only the empty margin trimmed: its panel is the same black.
*/

export type Company = {
  name: string;
  /** Words beside the picture, when it does not say who it is. */
  label?: string;
  /** `round`: shown as a circle. `solid`: has its own background, so it gets soft corners. */
  logo?: { src: string; w: number; h: number; round?: boolean; solid?: boolean };
  /** Co-owned. */
  partner?: boolean;
};

export type Group = { title: string; tone: string; companies: Company[] };

const dir = "/media/worked-with";

export const GROUPS: Group[] = [
  { title: "Hotels", tone: "on-morning", companies: [{ name: "Ramada by Wyndham, Ghaziabad", logo: { src: `${dir}/ramada.webp`, w: 355, h: 124 } }] },
  { title: "Top museum makers", tone: "on-noon", companies: [{ name: "Vishalaakshi Consultants", logo: { src: `${dir}/vishalaakshi.webp`, w: 1126, h: 192 } }] },
  { title: "Content agencies", tone: "on-teal", companies: [{ name: "Akima Films" }] },
  {
    title: "Film and animation",
    tone: "on-amber",
    companies: [{ name: "DJKC Studios", label: "DJKC Studios", logo: { src: `${dir}/djkc.webp`, w: 192, h: 192, round: true }, partner: true }],
  },
  { title: "AI companies", tone: "on-noon", companies: [{ name: "Alveek AI & Flow", logo: { src: `${dir}/alveek.webp`, w: 500, h: 105 } }] },
  { title: "Coaches and consultants", tone: "on-plum", companies: [{ name: "Richa", label: "@richienglishh", logo: { src: `${dir}/richa.webp`, w: 192, h: 192, round: true } }] },
  {
    title: "Clinics and doctors",
    tone: "bg-[#F1DCE7]",
    companies: [
      { name: "Sai Clinic", logo: { src: `${dir}/sai-clinic.webp`, w: 192, h: 192, solid: true } },
      { name: "HamSabKaDoctor", logo: { src: `${dir}/hamsabkadoctor.webp`, w: 562, h: 192, solid: true } },
      { name: "OPS Academy", label: "OPS Academy", logo: { src: `${dir}/ops-academy.webp`, w: 180, h: 180, solid: true } },
    ],
  },
  { title: "Agencies", tone: "on-amber", companies: [{ name: "Clients Forge" }] },
  { title: "Consulting firms", tone: "on-night !bg-black", companies: [{ name: "EY (Big 4)", logo: { src: `${dir}/ey.webp`, w: 244, h: 252 } }] },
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

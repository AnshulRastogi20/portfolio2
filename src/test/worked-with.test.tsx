import { existsSync } from "node:fs";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { WorkedWith } from "@/components/WorkedWith";
import { REVIEWS } from "@/lib/reviews";
import { GROUPS, withNotes } from "@/lib/worked-with";

const companies = GROUPS.flatMap((g) => g.companies);
const find = (n: string) => companies.find((c) => c.name.startsWith(n))!;
const strip = () => render(<MemoryRouter><WorkedWith reviews={REVIEWS} /></MemoryRouter>).container;
const count = (text: string, part: string) => text.split(part).length - 1;

afterEach(cleanup);

// The owner, 31 December 2026: "a running strip of all the logos and reviews and everything that we have worked with".
describe("the running strip on the home page", () => {
  it("names all eleven, as a picture's name or in words", () => {
    const html = strip().innerHTML;
    for (const n of ["Ramada by Wyndham, Ghaziabad", "Vishalaakshi Consultants", "Akima Films", "DJKC Studios", "Clients Forge", "Alveek", 'alt="Richa"', "@richienglishh", "Coaches and consultants", "Sai Clinic", "HamSabKaDoctor", "OPS Academy", "EY (Big 4)"]) expect(html).toContain(n);
    expect(companies).toHaveLength(11);
  });

  it("shows every review once, word for word, each leading to its own page or standing as the lead", () => {
    const box = strip();
    for (const r of REVIEWS) expect(count(box.textContent!, r.quote), r.author).toBe(1);
    expect(box.querySelectorAll('a[href^="/reviews/"]')).toHaveLength(REVIEWS.length - 1);
    expect(box.querySelector('a[href="/reviews"]')).not.toBeNull();
  });

  it("highlights words that are in the quote, and says which quotes are about Socioverse", () => {
    for (const r of REVIEWS.map(withNotes)) {
      expect(r.parts[1], `${r.author}: the highlight is not in the quote`).not.toBe("");
      expect(r.parts.join("")).toBe(r.quote);
      if (/Socioverse/.test(r.quote)) expect(r.about).toMatch(/^On Socioverse/);
    }
    expect(withNotes({ ...REVIEWS[0], id: "new", quote: "Good work." }).parts).toEqual(["Good work.", "", ""]);
  });

  it("calls nobody a client or a buyer, and gives no results", () => {
    const words = JSON.stringify(GROUPS).replace(/Clients Forge/g, "");
    expect(words).not.toMatch(/\bclients?\b|customer|bought|SIGHT|delivered|follower|installed|\u2014/i);
    expect(words).not.toContain("Warikoo");
  });

  // The owner, 1 January 2027, on the line that said what the work was: "it is not significant ... so you can remove it. use the logo of EY".
  it("says no work under any name, nor in the intro", () => {
    const names = strip().querySelector("section")!.textContent!;
    expect(names).not.toMatch(/website|software|demo|ads\b|video|booking|system|marketplace|exhibits|stories|book cover/i);
    expect(names).toContain("Who I've worked with.");
  });

  // The owner, the same day: Alveek is not mixed with DJKC Studios, and Richa is a photo and an Instagram name.
  it("keeps Alveek out of the studios' panel, and never writes Richa's full title", () => {
    const group = (n: string) => GROUPS.find((g) => g.companies.some((c) => c.name.startsWith(n)))!;
    expect(group("Alveek")).not.toBe(group("DJKC"));
    expect(group("Clients Forge")).not.toBe(group("DJKC"));
    expect(strip().innerHTML).not.toMatch(/Business English/);
  });

  // The owner, 1 January 2027: Akima Films "into a separate category called content agencies", Vishalaakshi under "top museum makers", similar widths.
  it("has his headings, and one shared width for every panel with one company", () => {
    expect(GROUPS.map((g) => [g.title, ...g.companies.map((c) => c.name.split(/[ ,]/)[0])].join(": "))).toEqual(["Hotels: Ramada", "Top museum makers: Vishalaakshi", "Content agencies: Akima", "Film and animation: DJKC", "AI companies: Alveek", "Coaches and consultants: Richa", "Clinics and doctors: Sai: HamSabKaDoctor: OPS", "Agencies: Clients", "Consulting firms: EY"]);
    GROUPS.forEach((g, i) => expect(g.tone, g.title).not.toBe(GROUPS[(i + 1) % GROUPS.length].tone));
    expect(strip().querySelectorAll(".run-one")).toHaveLength(8);
  });

  it("shows EY by its own logo, and DJKC as a venture partner everywhere", () => {
    const ey = strip().querySelectorAll('img[alt="EY (Big 4)"]');
    expect(ey).toHaveLength(1);
    expect(ey[0].getAttribute("src")).toBe("/media/worked-with/ey.webp");
    cleanup();
    expect(find("DJKC").partner).toBe(true);
    const djkc = REVIEWS.filter((r) => /DJKC/.test(r.role ?? ""));
    expect(count(strip().textContent!, "Venture partner")).toBe(djkc.length + 1);
  });

  it("has every picture in the site, loaded only when needed, and a button that stops it", () => {
    const box = strip();
    for (const img of box.querySelectorAll("img")) {
      expect(existsSync(`public${img.getAttribute("src")}`), img.src).toBe(true);
      expect(img.getAttribute("loading")).toBe("lazy");
    }
    const button = box.querySelector("button")!;
    fireEvent.click(button);
    expect(button.textContent).toBe("Play");
  });
});

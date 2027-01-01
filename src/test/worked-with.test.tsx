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
    for (const n of ["Ramada by Wyndham, Ghaziabad", "Vishalaakshi Consultants", "Akima Films", "DJKC Studios", "Clients Forge", "Alveek", "Richa, Business English Coach", "@richienglishh", "Sai Clinic", "HamSabKaDoctor", "OPS Academy", "EY (Big 4)", "Vendor management software demo"]) expect(html).toContain(n);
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
    for (const c of companies) expect(c.work, c.name).not.toMatch(/\d|%/);
    expect(words).not.toContain("Warikoo");
  });

  it("keeps EY as plain words for a demo, and DJKC as a venture partner everywhere", () => {
    expect(find("EY")).toEqual({ name: "EY (Big 4)", work: "Vendor management software demo" });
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

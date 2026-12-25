import { afterEach, describe, expect, it, vi } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { ComponentType } from "react";
import config from "../../vercel.json";
import { Footer } from "@/components/Footer";
import { Layout } from "@/components/Layout";
import { BLOG_POSTS } from "@/lib/data";
import { sitemapXml } from "@/lib/pages";
import { inrPrice, PRODUCTS_FOR_SALE } from "@/lib/productsForSale";
import { ROUTE_PATHS } from "@/lib/routes";
import { SELLER } from "@/lib/seller";
import Contact from "@/pages/Contact";
import Delivery from "@/pages/Delivery";
import Privacy from "@/pages/Privacy";
import BusinessPack from "@/pages/BusinessPack";
import LiveCall from "@/pages/LiveCall";
import OneChat from "@/pages/OneChat";
import Products from "@/pages/Products";
import RefundPolicy from "@/pages/RefundPolicy";
import Terms from "@/pages/Terms";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

const show = (Page: ComponentType) => render(<MemoryRouter><Page /></MemoryRouter>);
const textOf = (Page: ComponentType) => {
  const text = show(Page).container.textContent!.replace(/\s+/g, " ");
  cleanup();
  return text;
};
const PAGES = { "/terms": Terms, "/refund-policy": RefundPolicy, "/delivery": Delivery, "/products": Products, "/privacy": Privacy, "/contact": Contact };

afterEach(cleanup);

/** Razorpay reads these pages before it lets the site take payments, and buyers rely on them after. */
describe("the pages a buyer needs", () => {
  it("are routes, are in the footer and are in the sitemap", () => {
    const { container } = show(Footer);
    const sitemap = sitemapXml([]);
    for (const path of Object.keys(PAGES)) {
      expect(ROUTE_PATHS).toContain(path);
      expect(container.querySelector(`a[href="${path}"]`), path).not.toBeNull();
      expect(sitemap).toContain(`https://www.sightofanshul.com${path}<`);
    }
    for (const post of BLOG_POSTS) expect(sitemap).toContain(`/blog/${post.slug}<`);
    expect(config.redirects).toContainEqual({ source: "/shipping", destination: "/delivery", permanent: true });
  });

  it("show all six offers with both prices, and say payment is closed only while it is", () => {
    const text = textOf(Products);
    expect(PRODUCTS_FOR_SALE.map((p) => [p.price, inrPrice(p)])).toEqual([
      [19, "Rs 1,699"], [25, "Rs 2,299"], [19, "Rs 1,699"], [15, "Rs 1,399"], [59, "Rs 5,299"], [99, "Rs 8,999"],
    ]);
    for (const p of PRODUCTS_FOR_SALE) {
      expect(text).toContain(p.name);
      expect(text).toContain(`$${p.price} or ${inrPrice(p)} in India`);
    }
    show(Products);
    // What may have a checkout is decided and tested with the catalogue (pay-server.test.ts).
    const open = PRODUCTS_FOR_SALE.filter((p) => p.checkoutUrl).length;
    expect(screen.queryByText(/^buy /i)).toBeNull();
    expect(text.includes("Payment is not open yet")).toBe(open === 0);
  });

  it("give the owner's refund terms wherever refunds are described", () => {
    for (const Page of [Terms, RefundPolicy, Products]) {
      const text = textOf(Page);
      expect(text).toContain("within 24 hours of paying");
      expect(text).toMatch(/access ends when you are refunded/i);
      expect(text).toContain("by the end of the call");
      expect(text).toContain("cancel at least 24 hours before the call");
      expect(text).toMatch(/no refund if you don't turn up/i);
    }
    expect(textOf(RefundPolicy)).toContain("the correction held");
    expect(textOf(Terms)).toContain("cover everything on the products page, wherever the payment or booking step opens");
  });

  it("name the First Job Call, and take what was paid for it off SIGHT", () => {
    for (const Page of [LiveCall, OneChat, Products, Terms]) {
      const text = textOf(Page);
      expect(text).toContain("First Job Call");
      expect(text).toContain("If you later buy SIGHT, the $99 comes off the install price. If you paid Rs 8,999 in India, that comes off instead.");
      cleanup();
    }
    for (const Page of [LiveCall, Terms]) expect(textOf(Page)).toContain("A refunded call gives no credit.");
    expect(textOf(RefundPolicy)).toContain("no longer counts towards the install price of SIGHT");
    // The id and the address stay: checkout, the CRM and tracking use them.
    expect(PRODUCTS_FOR_SALE.find((p) => p.name === "First Job Call")?.id).toBe("live-call");
  });

  it("sell the pack at its own price, say what is not in it, and promise nothing", () => {
    const pack = PRODUCTS_FOR_SALE.find((p) => p.id === "business-pack")!;
    const four = PRODUCTS_FOR_SALE.filter((p) => p.id !== "business-pack" && p.id !== "live-call");
    const text = textOf(BusinessPack);
    expect(text).toContain("$59or Rs 5,299 in India");
    expect(text).not.toMatch(/\$99|Rs 8,999/);
    for (const name of [...four.map((p) => p.name), "The Missing Pieces"]) expect(text).toContain(name);
    for (const page of [text, textOf(Products)]) {
      expect(page).toContain("Bought one by one, the four products cost $78, or Rs 7,096 in India. The pack saves you $19, or Rs 1,797. That counts One Chat at its full price, which covers its film too. The pack leaves the film out.");
      expect(page).toContain("The One Chat film is not in the pack.");
    }
    expect(text).toContain("within 24 hours of paying. Your access ends when you are refunded.");
    // "Operator" and "install" are SIGHT's words; the guide gets no value of its own, and nothing hurries the buyer.
    expect(text).not.toMatch(/\bworth\b|valued?\b|operator|install|hurry|limited|only today|(hours|days) left/i);
    const { container } = show(BusinessPack);
    expect(container.querySelector("[data-checkout]") === null).toBe(pack.checkoutUrl === null);
  });

  it("name the seller and how to reach him", () => {
    for (const Page of [Terms, RefundPolicy, Privacy, Contact]) {
      const text = textOf(Page);
      for (const part of [SELLER.legalName, SELLER.tradeName, ...SELLER.addressLines, SELLER.phone, SELLER.email]) expect(text).toContain(part);
    }
  });
});

it("every page names its own address as the canonical one", () => {
  expect(readFileSync("index.html", "utf8")).not.toContain('rel="canonical"');
  render(<MemoryRouter initialEntries={["/terms"]}><Layout /></MemoryRouter>);
  expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://www.sightofanshul.com/terms");
});

it("no page carries an old promise, a gap or an em dash", () => {
  const files = ["src/pages", "src/components", "src/lib"].flatMap((dir) =>
    readdirSync(dir).filter((f) => /\.tsx?$/.test(f)).map((f) => join(dir, f)),
  );
  // Admin's traffic report counts the last 30 days; it is not a promise to anybody.
  const old = /not taking\s+(any\s+)?(new\s+)?clients|nothing on this page is for\s+sale|30[- ]days?|thirty[- ]days?|\u2014|live setup call|\bTODO\b|\bTBD\b|\[gap/i;
  for (const f of files.filter((f) => !f.endsWith("TrafficTab.tsx"))) expect(readFileSync(f, "utf8").match(old)?.[0], f).toBeUndefined();
});

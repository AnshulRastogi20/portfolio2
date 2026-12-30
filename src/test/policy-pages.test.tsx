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
import { inrPrice, isCall, PRODUCTS_FOR_SALE } from "@/lib/productsForSale";
import { ROUTE_PATHS } from "@/lib/routes";
import { SELLER } from "@/lib/seller";
import Contact from "@/pages/Contact";
import Delivery from "@/pages/Delivery";
import Privacy from "@/pages/Privacy";
import BusinessPack from "@/pages/BusinessPack";
import ClaudeCampaigns from "@/pages/ClaudeCampaigns";
import KitCall from "@/pages/KitCall";
import LiveCall from "@/pages/LiveCall";
import OneChat from "@/pages/OneChat";
import Products from "@/pages/Products";
import ReelFactory from "@/pages/ReelFactory";
import RefundPolicy from "@/pages/RefundPolicy";
import Terms from "@/pages/Terms";
import ZeroTo50 from "@/pages/ZeroTo50";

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

  it("show all seven offers with both prices, One Chat as free, and say payment is closed only while it is", () => {
    const text = textOf(Products);
    // The First Ads Call is offered to the ads kit's buyers only, so it is in no list.
    const LISTED = PRODUCTS_FOR_SALE.filter((p) => p.id !== "ads-call");
    expect(text).not.toContain("First Ads Call");
    expect(LISTED.map((p) => [p.price, inrPrice(p)])).toEqual([
      [25, "Rs 2,299"], [19, "Rs 1,699"], [15, "Rs 1,399"], [19, "Rs 1,699"], [99, "Rs 8,999"], [79, "Rs 7,199"], [99, "Rs 8,999"],
    ]);
    for (const p of LISTED) {
      expect(text).toContain(p.name);
      expect(text).toContain(`$${p.price} or ${inrPrice(p)} in India`);
    }
    const { container } = show(Products);
    const free = container.querySelector("article#one-chat")!.textContent!;
    expect(free).toContain("Free");
    expect(free).not.toMatch(/\$\d|Rs \d|film/i);
    // What may have a checkout is decided and tested with the catalogue (pay-server.test.ts).
    const open = PRODUCTS_FOR_SALE.filter((p) => p.checkoutUrl).length;
    expect(screen.queryByText(/^buy /i)).toBeNull();
    expect(text.includes("Payment is not open yet")).toBe(open === 0);
    // A price without a way to pay says so, there and on the cards under every product page.
    for (const p of LISTED)
      expect(container.querySelector(`article#${p.id}`)!.textContent!.includes("Not on sale yet"), p.id).toBe(p.checkoutUrl === null);
    cleanup();
    const footer = show(Footer).container;
    for (const p of LISTED)
      expect(footer.querySelector(`a[href="/${p.id}"]`)!.textContent!.endsWith(p.checkoutUrl ? `$${p.price}` : "Not on sale yet"), p.id).toBe(true);
    cleanup();
    for (const row of show(BusinessPack).container.querySelectorAll("li")) {
      const p = PRODUCTS_FOR_SALE.find((x) => row.querySelector(`h3 a[href="/${x.id}"]`));
      if (p) expect(row.textContent!.includes("Not on sale yet"), p.id).toBe(p.checkoutUrl === null);
    }
    cleanup();
    for (const card of show(ZeroTo50).container.querySelectorAll('a[href="/ads-with-claude"], a[href="/business-pack"], a[href="/ai-product"]'))
      expect(card.textContent!.includes("Not on sale yet"), card.textContent!).toBe(card.getAttribute("href") === "/business-pack");
  });

  it("say at the first buy button of The Reel Factory that Windows and Mac are not tested", () => {
    const { container } = show(ReelFactory);
    const top = container.querySelector("#first-buy")!.parentElement!;
    expect(top.textContent).toContain("Windows and Mac are not tested yet.");
    expect(container.querySelector("#get")!.textContent).toContain("Windows and Mac are not tested yet.");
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
    expect(textOf(Terms)).toContain("cover everything on the products page, and the First Ads Call, wherever the payment or booking step opens");
  });

  it("name the First Job Call, and take what was paid for it off SIGHT", () => {
    for (const Page of [LiveCall, Products, Terms]) {
      const text = textOf(Page);
      expect(text).toContain("First Job Call");
      expect(text).toContain("If you later buy SIGHT, the $99 comes off its price. If you paid Rs 8,999 in India, that comes off instead.");
      cleanup();
    }
    for (const Page of [LiveCall, Terms]) expect(textOf(Page)).toContain("A refunded call gives no credit.");
    expect(textOf(RefundPolicy)).toContain("no longer counts towards the price of SIGHT");
    // The id and the address stay: checkout, the CRM and tracking use them.
    expect(PRODUCTS_FOR_SALE.find((p) => p.name === "First Job Call")?.id).toBe("live-call");
  });

  it("describe the First Ads Call as the kit's first hour, with the same terms, and promise nothing", () => {
    const text = textOf(KitCall);
    for (const part of [
      "$99or Rs 8,999 in India", "One hour, just you and me", "do all the clicking", "You need the kit for this call, and it is not included: What Is Wrong With My Ads?",
      "the money sheet", "The last 7 full days, and the month before", "trust the sheet", "the one sheet the check names", "what you can lose from today and still be fine",
      "one thing to change next", "a date to look again", "the follow-up call to finish it is free", "never ask for a password or for access to your ad account", "I can't promise that",
      "Full refund if you don't have one thing to change next, or a date to look again,", "the $99 comes off its price", "A refunded call gives no credit.",
    ]) expect(text).toContain(part);
    expect(text).not.toMatch(/setup|First Job Call|hurry|limited|only today|guaranteed/i);
    for (const Page of [Terms, RefundPolicy]) {
      const policy = textOf(Page);
      expect(policy).toContain("The First Ads Call");
      expect(policy).toMatch(/you don't have one thing to change next, or a date to look again/);
      expect(policy).toMatch(/kit (What Is Wrong With My Ads\? )?(The kit )?is not (included|part of this call)/);
    }
    expect(textOf(LiveCall)).not.toContain("First Ads Call");
  });

  it("sell the pack at its own price, say what is not in it, and promise nothing", () => {
    const pack = PRODUCTS_FOR_SALE.find((p) => p.id === "business-pack")!;
    const singly = PRODUCTS_FOR_SALE.filter((p) => p.id !== "business-pack" && !isCall(p.id));
    const text = textOf(BusinessPack);
    expect(text).toContain("$79or Rs 7,199 in India");
    expect(text).toContain("The First Job CallThe hour with me is separate.");
    for (const name of [...singly.map((p) => p.name), "The Missing Pieces"]) expect(text).toContain(name);
    for (const page of [text, textOf(Products)]) {
      // Its price is set again before it opens, so a closed pack promises no saving and is compared with nothing.
      expect(/saves you|one by one/i.test(page)).toBe(pack.checkoutUrl !== null);
      expect(page).toMatch(/free One Chat folder/);
      expect(page).not.toMatch(/One Chat film/);
    }
    expect(text).toContain("within 24 hours of paying. Your access ends when you are refunded.");
    // "Operator" and "install" are SIGHT's words; the guide gets no value of its own, and nothing hurries the buyer.
    expect(text).not.toMatch(/\bworth\b|valued?\b|operator|install|hurry|limited|only today|(hours|days) left/i);
    const { container } = show(BusinessPack);
    expect(container.querySelector("[data-checkout]") === null).toBe(pack.checkoutUrl === null);
  });

  it("show the search and the ads guide with their limits, and promise no result", () => {
    const search = textOf(ZeroTo50);
    expect(search).toContain("No Google Ads. No paid backlinks. No paid articles. No SEO person.");
    expect(search).toContain("I have run Meta ads for Socioverse. They are not in these numbers.");
    // He has run ads, and his page stood third, not first.
    expect(search).not.toMatch(/no ads\b|without ads|first on google|(number|no\.?) ?(1|one) on google|rank(s|ed)? (first|#1)/i);
    const campaigns = textOf(ClaudeCampaigns);
    expect(campaigns).toContain("That is sales, not profit");
    expect(campaigns).toContain("They are not Meta's count.");
    // The kit's rules are not all his own work, so its page does not say they are.
    expect(campaigns).not.toContain("worked out for myself");
    expect(campaigns).toContain("what I learned from others");
    expect(campaigns).not.toMatch(/SIGHT\b(?!.of)|act_\d|\d{12,}/);
    for (const text of [search, campaigns]) {
      expect(text).toContain("There is no guarantee they will work for you.");
      expect(text).toContain("within 24 hours of paying. Your access ends when you are refunded.");
      expect(text).not.toMatch(/\bvalued at\b|hurry|limited|only today|(hours|days) left|guaranteed/i);
    }
    for (const [Page, id] of [[ZeroTo50, "zero-to-50"], [ClaudeCampaigns, "ads-with-claude"]] as const) {
      const { container } = show(Page);
      expect(container.querySelector("[data-checkout]") === null).toBe(PRODUCTS_FOR_SALE.find((p) => p.id === id)!.checkoutUrl === null);
      cleanup();
    }
  });

  it("say on the privacy page which emails every buyer may get, when they stop and what is looked up", () => {
    const text = textOf(Privacy);
    for (const part of [
      "Emails after you buy. I may send you a few.",
      "A single product: up to three over about ten days. One on getting started, one about the First Job Call and one about SIGHT.",
      "What Is Wrong With My Ads?: the same, but about the First Ads Call instead of the First Job Call.",
      "The First Job Call or the First Ads Call: one about SIGHT, the day after your call.",
      "An offer that is not on sale is left out.",
      "refunded for anything you bought here, book the free SIGHT call or reply",
      "I also look up what else was bought with your email address",
    ]) expect(text).toContain(part);
    expect(text).not.toContain("Emails after you buy One Chat");
    // The pack's own emails are described only while somebody can buy the pack.
    const packOpen = PRODUCTS_FOR_SALE.find((p) => p.id === "business-pack")!.checkoutUrl !== null;
    for (const part of ["The pack: up to three over about ten days.", "it can be five in total, and later than ten days after your first purchase"])
      expect(text.includes(part), part).toBe(packOpen);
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

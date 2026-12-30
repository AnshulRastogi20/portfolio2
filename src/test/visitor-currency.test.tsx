import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { GET as offers } from "../../api/pay/offers.js";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

/** The kit page and the pages of the calls, with the server's own prices, as a visitor from each country sees them. */
type Answer = () => Promise<Response>;
const from = (country: string): Answer => async () => offers(new Request("https://www.sightofanshul.com/api/pay/offers?currency=INR", { headers: { "x-vercel-ip-country": country } }));

let answer: Answer;
beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  vi.stubGlobal("fetch", (url: string) => (String(url).startsWith("/api/pay/offers") ? answer() : Promise.resolve(Response.json({}))));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const PAGES = { kit: () => import("@/pages/ClaudeCampaigns"), adsCall: () => import("@/pages/KitCall"), jobCall: () => import("@/pages/LiveCall"), pack: () => import("@/pages/BusinessPack") };
const load = async (name: keyof typeof PAGES) => {
  const { default: Page } = await PAGES[name]();
  const { Footer } = await import("@/components/Footer");
  return <MemoryRouter><Page /><Footer /></MemoryRouter>;
};
const open = async (name: keyof typeof PAGES) => {
  const page = await load(name);
  let root!: HTMLElement;
  await act(async () => {
    root = render(page).container;
  });
  return root;
};
const words = (el: Element) => el.textContent!.replace(/\s+/g, " ");
const hidden = (el: Element) => el.querySelectorAll('[style*="hidden"]').length;

describe("a visitor who pays in rupees", () => {
  beforeEach(() => void (answer = from("IN")));

  it("reads Rs 8,999 and no dollar price of ours on the kit page", async () => {
    const root = await open("kit");
    expect(words(root.querySelector("#first-buy p")!)).toBe("Rs 8,999");
    expect(words(root.querySelector("#get p")!)).toBe("Rs 8,999");
    const text = words(root);
    expect(text).toContain("you spend about Rs 1,400 a day or more");
    expect(text).toContain("I refund the Rs 8,999 in full");
    expect(text).not.toContain("in India");
    // Claude Pro is Anthropic's own price.
    expect(text.match(/\$\d[\d,]*/g)).toEqual(["$20"]);
    expect(hidden(root)).toBe(0);
  });

  it("reads no dollar price of ours on the First Ads Call", async () => {
    const text = words(await open("adsCall"));
    expect(text).toContain("It costs Rs 8,999 on its own page");
    expect(text).toContain("If you later buy SIGHT, the Rs 8,999 comes off its price. A refunded call gives no credit.");
    expect(text).not.toMatch(/\$\d/);
  });

  it("reads one price for the First Job Call, everywhere on its page", async () => {
    const text = words(await open("jobCall"));
    expect(text).toContain("the two of us on the Rs 8,999 call");
    expect(text).not.toContain("$99");
  });

  it("reads rupees alone in the lists of the Business Pack page", async () => {
    const text = words(await open("pack"));
    for (const price of ["Rs 2,299", "Rs 1,699", "Rs 1,399", "Rs 8,999", "Rs 7,199"]) expect(text).toContain(price);
    expect(text).not.toMatch(/\$\d/);
  });
});

describe("a visitor from anywhere else", () => {
  it("reads the page as it was, and ?currency= changes nothing on the live site", async () => {
    answer = from("US");
    const root = await open("kit");
    expect(words(root.querySelector("#first-buy p")!)).toBe("$99or Rs 8,999 in India");
    expect(words(root.querySelector("#get p")!)).toBe("$99or Rs 8,999 in India");
    const text = words(root);
    expect(text).toContain("you spend $15 a day or more");
    expect(text).toContain("I refund the $99 in full");
    expect(text).not.toContain("1,400");
    expect(hidden(root)).toBe(0);
    cleanup();
    expect(words(await open("pack"))).toMatch(/\$99Rs 8,999.*The pack, with the guide\$79Rs 7,199/);
    cleanup();
    expect(words(await open("adsCall"))).toContain("the $99 comes off its price. If you paid Rs 8,999 in India, that comes off instead.");
  });
});

describe("while the prices are not here", () => {
  it("no price is seen, in the built page or on the screen, and the text is still in the file", async () => {
    answer = () => new Promise(() => {});
    const page = await load("kit");
    const built = document.createElement("div");
    built.innerHTML = renderToString(page);
    for (const root of [built, await open("kit")]) {
      expect(words(root)).toContain("I refund the $99 in full");
      const prices = [...root.querySelectorAll("*")].filter((e) => !e.children.length && /\$99|or Rs 8,999/.test(e.textContent!));
      expect(prices.length).toBeGreaterThan(4);
      for (const e of prices) expect(e.closest<HTMLElement>('[style*="hidden"]'), e.textContent!).toHaveClass("price-wait");
    }
  });

  it.each<[string, Answer]>([
    ["the server says no", async () => Response.json({ error: "later" }, { status: 500 })],
    ["the network is down", () => Promise.reject(new Error("offline"))],
  ])("the dollar price with the rupee price below shows when %s", async (_, broken) => {
    answer = broken;
    const root = await open("kit");
    expect(words(root.querySelector("#first-buy p")!)).toBe("$99or Rs 8,999 in India");
    expect(words(root)).toContain("you spend $15 a day or more");
    expect(hidden(root)).toBe(0);
  });

  it("the same shows after six seconds without an answer, and a late answer still counts", async () => {
    vi.useFakeTimers();
    let late!: (r: Response) => void;
    answer = () => new Promise((resolve) => (late = resolve));
    const root = await open("kit");
    expect(hidden(root)).toBeGreaterThan(0);
    await act(async () => void vi.advanceTimersByTime(6000));
    expect(hidden(root)).toBe(0);
    expect(words(root.querySelector("#first-buy p")!)).toBe("$99or Rs 8,999 in India");
    const rupees = await from("IN")();
    await act(async () => {
      late(rupees);
      await vi.advanceTimersByTimeAsync(10);
    });
    expect(words(root.querySelector("#first-buy p")!)).toBe("Rs 8,999");
  });
});

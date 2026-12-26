import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

/** The buy button, the checkout page and the buyer's page, with the server and Razorpay's window played by the test. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Rec = Record<string, any>;
let currency: "INR" | "USD";
let verified: boolean;
let testShop: boolean;
let calls: { url: string; body: Rec | null }[];
let windows: Rec[];
let access: { status: number; body: Rec };
/** What /api/pay/upgrade answers. */
let upgrade: { status: number; body: Rec };

beforeEach(() => {
  vi.resetModules();
  currency = "INR";
  verified = true;
  testShop = false;
  calls = [];
  windows = [];
  upgrade = { status: 200, body: { offer: null } };
  localStorage.clear();
  sessionStorage.clear();
  vi.stubGlobal("Razorpay", class {
    constructor(public options: Rec) {}
    on() {}
    open() {
      windows.push(this.options);
    }
  });
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    calls.push({ url, body: init?.body ? JSON.parse(String(init.body)) : null });
    const json = (b: unknown, status = 200) => Promise.resolve(Response.json(b, { status }));
    if (url.startsWith("/api/pay/offers")) return json({ currency, ...(testShop ? { test: true } : {}), offers: { "one-chat": { price: currency === "INR" ? "Rs 1,699" : "$19", open: true }, "live-call": { price: "Rs 8,999", open: true } } });
    if (url === "/api/pay/order") return json({ order_id: "order_1", amount: 169900, currency, key_id: "rzp_x", name: "Run Your Company From One Chat" });
    if (url === "/api/pay/verify") return verified ? json({ ok: true, order: "/order?o=one-chat&p=pay_1&k=abc" }) : json({ error: "later" }, 502);
    if (url.startsWith("/api/pay/access")) return json(access.body, access.status);
    if (url.startsWith("/api/pay/upgrade")) return json(upgrade.body, upgrade.status);
    return json({});
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.doUnmock("@/lib/productsForSale");
  vi.restoreAllMocks();
});

async function open(path: string, sold: string[] = ["one-chat"]) {
  vi.doMock("@/lib/productsForSale", async (original) => {
    const real = await original<typeof import("@/lib/productsForSale")>();
    const list = real.PRODUCTS_FOR_SALE.map((p) => ({ ...p, checkoutUrl: sold.includes(p.id) ? `/buy/${p.id}` : null }));
    return { ...real, PRODUCTS_FOR_SALE: list, productForSale: (id: string) => list.find((p) => p.id === id)! };
  });
  window.history.replaceState(null, "", path);
  const checkout = await import("@/lib/checkout");
  const { BuyLink, Price } = await import("@/tracking");
  const { default: Buy } = await import("@/pages/Buy");
  const { default: Order } = await import("@/pages/Order");
  await act(async () => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/buy/:id" element={<Buy />} />
          <Route path="/order" element={<Order />} />
          <Route path="*" element={<><Price product="one-chat" /><BuyLink product="one-chat">Get it</BuyLink></>} />
        </Routes>
      </MemoryRouter>,
    );
  });
  return checkout;
}
const paid = { razorpay_payment_id: "pay_1", razorpay_order_id: "order_1", razorpay_signature: "s" };
const click = async (name: string) => act(async () => void fireEvent.click(screen.getByText(name)));

describe("the buy button", () => {
  it("opens the window on the page, UPI apps first in India, with the price shown", async () => {
    await open("/one-chat");
    expect(screen.getByText("Rs 1,699")).toBeVisible();
    await click("Get it");
    await waitFor(() => expect(windows).toHaveLength(1));
    expect(windows[0]).toMatchObject({ order_id: "order_1", currency: "INR", amount: 169900 });
    const display = windows[0].config.display;
    expect(display.sequence).toEqual(["block.upi_apps"]);
    expect(display.blocks.upi_apps.instruments[0]).toMatchObject({ method: "upi", flows: ["intent", "qr"] });
    const { body } = calls.find((c) => c.url === "/api/pay/order")!;
    expect(body).toMatchObject({ product: "one-chat", landing_path: "/one-chat" });
    expect(Object.keys(body!)).not.toContain("amount");
  });

  it("in the test shop every page says so, and no page anywhere else", async () => {
    const { TestShopNote } = await import("@/components/TestShopNote");
    render(<TestShopNote />);
    expect(screen.queryByRole("note")).toBeNull();
    cleanup();
    vi.stubGlobal("location", { hostname: "soa.upnrunning0.workers.dev" });
    render(<TestShopNote />);
    expect(screen.getByRole("note")).toHaveTextContent(/^Test shop: no real money/);
    const { readFileSync } = await import("node:fs");
    expect(readFileSync("src/App.tsx", "utf8")).toMatch(/<TestShopNote \/>[\s\S]*<Routes>/);
  });

  it("ties the visit to its order in the site's own count, only while tracking is on", async () => {
    const counted = () => calls.filter((c) => c.url.includes("/rest/v1/site_events")).flatMap((c) => c.body as unknown as Rec[]);
    await open("/one-chat");
    const { startTracking, stopTracking } = await import("@/tracking/track");
    const { flushSiteEvents } = await import("@/tracking/siteEvents");
    await click("Get it");
    await waitFor(() => expect(windows).toHaveLength(1));
    flushSiteEvents();
    expect(counted()).toEqual([]);

    await act(async () => windows[0].modal.ondismiss());
    startTracking(() => undefined);
    await click("Get it");
    await waitFor(() => expect(windows).toHaveLength(2));
    flushSiteEvents();
    stopTracking();
    expect(counted()).toMatchObject([{ event: "order_made", path: "/one-chat", props: { product: "one-chat", order: "order_1", currency: "INR" } }]);
    expect(counted()[0].visit_id).toBeTruthy();
  });

  it("shows cards first abroad", async () => {
    currency = "USD";
    await open("/one-chat");
    expect(screen.getByText("$19")).toBeVisible();
    await click("Get it");
    await waitFor(() => expect(windows).toHaveLength(1));
    expect(windows[0].config.display.sequence).toEqual(["block.cards"]);
  });

  it("is there for everything in the test shop, on sale or not", async () => {
    testShop = true;
    await open("/one-chat", []);
    await click("Get it");
    await waitFor(() => expect(windows).toHaveLength(1));
    cleanup();
    vi.resetModules();
    await open("/buy/one-chat", []);
    expect(await screen.findByRole("button", { name: /Pay/ })).toBeVisible();
  });

  it("is not there for a product that cannot be delivered, and its page says so", async () => {
    await open("/one-chat", []);
    expect(screen.queryByText("Get it")).toBeNull();
    cleanup();
    vi.resetModules();
    await open("/buy/one-chat", []);
    expect(await screen.findByText("This is not on sale yet.")).toBeVisible();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText(/within 24 hours of paying. Your access ends when you are refunded/)).toBeVisible();
  });
});

describe("a payment", () => {
  it("that cannot be confirmed is checked again, never paid again", async () => {
    verified = false;
    await open("/buy/one-chat");
    await act(async () => void fireEvent.click(await screen.findByRole("button", { name: /Pay/ })));
    await waitFor(() => expect(windows).toHaveLength(1));
    await act(async () => windows[0].handler(paid));
    expect(await screen.findByText("Check my payment")).toBeVisible();
    expect(screen.getByText("pay_1")).toBeVisible();
    expect(screen.getByText(/Don't pay twice/)).toBeVisible();
    expect(screen.queryByRole("button", { name: /^Pay/ })).toBeNull();
    await click("Check my payment");
    expect(calls.filter((c) => c.url === "/api/pay/verify")).toHaveLength(2);
    expect(calls.filter((c) => c.url === "/api/pay/order")).toHaveLength(1);
  });

  it("that is confirmed is kept, so the page offers the order next time", async () => {
    localStorage.setItem("soa.order.one-chat", JSON.stringify({ r: paid, order: "/order?o=one-chat&p=pay_1&k=abc" }));
    await open("/buy/one-chat");
    expect(screen.getByText("Open my order")).toBeVisible();
    await click("Buy it again");
    expect(await screen.findByRole("button", { name: /Pay/ })).toBeVisible();
  });
});

describe("the checkout of a pack upgrade", () => {
  const FROM = "o=one-chat&p=pay_1&k=abc";

  it("shows this buyer's price and sends their order link, never a price", async () => {
    localStorage.setItem("soa.upgrade", FROM);
    upgrade.body = { offer: { price: "$60", pack: "$79", singles: "$19", least: false, count: 1, usd: 60 } };
    await open("/buy/pack-upgrade");
    const button = await screen.findByRole("button", { name: "Pay $60" });
    expect(calls.find((c) => c.url.startsWith("/api/pay/upgrade"))!.url).toBe(`/api/pay/upgrade?${FROM}`);
    expect(screen.getByText(/closes only the pack/)).toBeVisible();
    expect(screen.getByText(/The One Chat film is not in the pack/)).toBeVisible();
    await act(async () => void fireEvent.click(button));
    await waitFor(() => expect(windows).toHaveLength(1));
    const { body } = calls.find((c) => c.url === "/api/pay/order")!;
    expect(body).toMatchObject({ product: "pack-upgrade", from: FROM });
    expect(Object.keys(body!)).not.toContain("amount");
    // The address the trackers read holds nothing of the order.
    expect(window.location.href).toMatch(/\/buy\/pack-upgrade$/);
  });

  it("sells nothing without an order link or without an offer", async () => {
    await open("/buy/pack-upgrade");
    expect(await screen.findByText(/Open this from your order page/)).toBeVisible();
    expect(calls.filter((c) => c.url.startsWith("/api/pay/upgrade"))).toEqual([]);
    cleanup();
    vi.resetModules();
    localStorage.setItem("soa.upgrade", FROM);
    await open("/buy/pack-upgrade");
    expect(await screen.findByText("There is no pack price for your order right now.")).toBeVisible();
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("the buyer's page", () => {
  const files = [{ id: "setup", label: "The setup folder", name: "one-chat.zip" }];

const after = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
  const order = (product: string, name = product) => ({ status: 200, body: { state: "open", product, name, files, booking: null, ref: "abc123def456" } });
  const SIXTY = { price: "$60", pack: "$79", singles: "$19", least: false, count: 1, usd: 60, mailbox: false };

  it("gives a single product's buyer the files, then the pack, then the call as a small second option, and no SIGHT", async () => {
    access = order("one-chat");
    upgrade.body = { offer: SIXTY };
    await open("/order?o=one-chat&p=pay_1&k=abc", ["one-chat", "live-call", "business-pack"]);
    const link = await screen.findByRole("link", { name: /The setup folder/ });
    expect(link.getAttribute("href")).toBe("/api/pay/download?o=one-chat&p=pay_1&k=abc&f=setup");
    const pack = await screen.findByRole("link", { name: "Get the pack for $60" });
    const call = screen.getByRole("link", { name: /Book the call/ });
    expect([after(link, pack), after(pack, call)]).toEqual([true, true]);
    expect([pack.className.includes("btn-main"), call.className.includes("btn-main")]).toEqual([true, false]);
    const words = pack.closest(".panel")!.textContent!;
    for (const part of [/for \$60 more/, /other five products and The Missing Pieces/, /costs \$79. Your product cost \$19/, /The One Chat film is not in the pack. You keep yours/, /24 hours from this payment/, /closes only the pack/]) expect(words).toMatch(part);
    expect(words).toMatch(/Bought another product before, with the same email address\? Open this page from the link in your email/);
    expect(words).not.toMatch(/install|operator|hurry|only today|[\u2013\u2014]/i);
    expect(document.querySelector('a[href*="sight/call"]')).toBeNull();
    // This page's address opens the files: the payment window must not open here, and the address goes to the checkout only through storage.
    expect(pack.getAttribute("href")).toBe("/buy/pack-upgrade");
    expect(localStorage.getItem("soa.upgrade")).toBe("o=one-chat&p=pay_1&k=abc");
    await act(async () => void fireEvent.click(call));
    expect(calls.filter((c) => c.url === "/api/pay/order")).toEqual([]);
    expect(windows).toEqual([]);
  });

  it("says which emails this buyer may get, and promises none", async () => {
    const start = "one on getting started, ";
    const rest = "one about the First Job Call and one about SIGHT.";
    const single = `I may also send you up to four emails over about ten days: ${start}one about The All-in-One Business Pack, ${rest} If you buy the pack later, its own emails take over from there. Every one has a link that stops them.`;
    const pack = `I may also send you up to three emails over about ten days: ${start}${rest} Every one has a link that stops them.`;
    const call = "I may also send you one email about SIGHT, the day after your call. It has a link that stops these emails.";
    const singles = ["one-chat", "ai-product", "reel-factory", "comment-to-customer", "zero-to-50", "ads-with-claude"];
    for (const [id, line] of [...singles.map((s) => [s, single]), ["business-pack", pack], ["pack-upgrade", pack], ["live-call", call]]) {
      access = order(id);
      await open(`/order?o=${id}&p=pay_1&k=abc`, []);
      expect((await screen.findByText(/^I may also send you/)).textContent, id).toBe(line);
      cleanup();
      vi.resetModules();
    }
  }, 60000);

  it("says how many products count and never which, and the lowest price without a wrong sum", async () => {
    access = order("zero-to-50");
    upgrade.body = { offer: { price: "Rs 3,201", pack: "Rs 7,199", singles: "Rs 3,998", least: false, count: 2, usd: 35, mailbox: true } };
    await open("/order?o=zero-to-50&p=pay_1&k=abc", []);
    const words = (await screen.findByRole("link", { name: "Get the pack for Rs 3,201" })).closest(".panel")!.textContent!;
    expect(words).toMatch(/the four products you don't have, and The Missing Pieces/);
    expect(words).toMatch(/Your 2 products cost Rs 3,998/);
    expect(words).not.toMatch(/Bought another product before/);
    expect(words).toMatch(/The One Chat film is not in the pack/);
    expect(words).not.toMatch(/You keep yours/);
    cleanup();
    vi.resetModules();
    upgrade.body = { offer: { price: "$15", pack: "$79", singles: "$122", least: true, count: 6, usd: 15 } };
    await open("/order?o=zero-to-50&p=pay_1&k=abc", []);
    const least = (await screen.findByRole("link", { name: "Get the pack for $15" })).closest(".panel")!.textContent!;
    expect(least).toMatch(/You get The Missing Pieces/);
    expect(least).toMatch(/With what you already own, you pay \$15/);
    expect(least).not.toContain("$122");
  });

  it("shows no trace of the pack without an offer, or when it could not be worked out, and the files are there all the same", async () => {
    for (const answer of [{ status: 200, body: { offer: null } }, { status: 502, body: { error: "x" } }]) {
      access = order("comment-to-customer");
      upgrade = answer;
      await open("/order?o=comment-to-customer&p=pay_1&k=abc", []);
      expect(await screen.findByRole("link", { name: /The setup folder/ })).toBeVisible();
      expect(document.querySelector('[data-place="pack step"], a[href*="pack"]')).toBeNull();
      expect(screen.queryByText(/Get the/)).toBeNull();
      expect(screen.queryByText(/Book the call/)).toBeNull();
      expect(localStorage.getItem("soa.upgrade")).toBeNull();
      cleanup();
      vi.resetModules();
    }
  });

  it("gives a pack buyer the call as the main offer, then SIGHT with its price and terms, and asks for no pack", async () => {
    for (const id of ["business-pack", "pack-upgrade"]) {
      access = order(id);
      await open(`/order?o=${id}&p=pay_1&k=abc`, ["live-call", "business-pack"]);
      const call = await screen.findByRole("link", { name: /Book the call/ });
      expect(call.className, id).toContain("btn-main");
      const sight = screen.getByRole("link", { name: "Book the free 15-minute call" });
      expect(after(call, sight), id).toBe(true);
      expect(new URL(sight.getAttribute("href")!).search, id).toBe(`?utm_source=sightofanshul&utm_medium=buyer_page&utm_campaign=${id.replace("-", "")}_buyer&utm_content=order_page&utm_term=abc123def456`);
      expect(screen.getByText("$1,999 for the install, plus $400 a month for support.")).toBeVisible();
      // The price never stands without its terms.
      const terms = screen.getByText(/This is the founding price/).textContent;
      for (const part of [/at least three months/, /server, database and AI bills go to you/, /case study/]) expect(terms).toMatch(part);
      expect(calls.filter((c) => c.url.startsWith("/api/pay/upgrade")), id).toEqual([]);
      expect(Boolean(screen.queryByText(/closes only the pack/)), id).toBe(id === "pack-upgrade");
      cleanup();
      vi.resetModules();
    }
  });

  it("a pack whose counted product was refunded says why it is closed", async () => {
    access = { status: 403, body: { state: "linked" } };
    await open("/order?o=pack-upgrade&p=pay_1&k=abc");
    expect(await screen.findByText("This pack is closed.")).toBeVisible();
    expect(screen.queryByRole("link", { name: /Download/ })).toBeNull();
  });

  it("gives a call buyer the booking, and no second call", async () => {
    access = { status: 200, body: { state: "open", product: "live-call", name: "First Job Call", files, booking: "https://www.socioverse.io/b?payment_id=pay_1" } };
    await open("/order?o=live-call&p=pay_1&k=abc", ["live-call"]);
    expect((await screen.findByRole("link", { name: "Pick a time" })).getAttribute("href")).toContain("payment_id=pay_1");
    expect(screen.queryByText(/Book the call/)).toBeNull();
    expect(screen.getByText("If you later buy SIGHT, what you paid for this call comes off its price. A refunded call gives no credit.")).toBeVisible();
  });

  it("says a test order is one, and offers no booking", async () => {
    access = { status: 200, body: { state: "open", product: "live-call", name: "First Job Call", files, booking: null, test: true } };
    await open("/order?o=live-call&p=pay_1&k=abc");
    expect(await screen.findByText("Test order. Nothing was bought.")).toBeVisible();
    expect(screen.queryByText(/pick your hour/)).toBeNull();
    expect(screen.queryByText("Pick a time")).toBeNull();
  });

  it("is closed after a refund and for a broken link", async () => {
    access = { status: 403, body: { state: "refunded" } };
    await open("/order?o=one-chat&p=pay_1&k=abc");
    expect(await screen.findByText("This order was refunded.")).toBeVisible();
    expect(screen.queryByText(/SIGHT/)).toBeNull();
    expect(screen.queryByRole("link", { name: /Download/ })).toBeNull();
    cleanup();
    vi.resetModules();
    access = { status: 403, body: { state: "invalid" } };
    await open("/order");
    expect(await screen.findByText("This link does not open an order.")).toBeVisible();
  });

  it("is private to the trackers", async () => {
    const { isPrivatePath } = await import("@/tracking/config");
    expect([isPrivatePath("/order"), isPrivatePath("/unsubscribe"), isPrivatePath("/orders-of-magnitude"), isPrivatePath("/buy/one-chat")]).toEqual([true, true, false, false]);
  });
});

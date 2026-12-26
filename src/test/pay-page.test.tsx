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

beforeEach(() => {
  vi.resetModules();
  currency = "INR";
  verified = true;
  testShop = false;
  calls = [];
  windows = [];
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

describe("the buyer's page", () => {
  const files = [{ id: "setup", label: "The setup folder", name: "one-chat.zip" }];

  it("gives the files, then offers the call, then SIGHT's free call with buyer tags", async () => {
    access = { status: 200, body: { state: "open", product: "one-chat", name: "Run Your Company From One Chat", files, booking: null, ref: "abc123def456" } };
    await open("/order?o=one-chat&p=pay_1&k=abc", ["one-chat", "live-call"]);
    const link = await screen.findByRole("link", { name: /The setup folder/ });
    expect(screen.getByText("It's yours.")).toBeVisible();
    expect(link.getAttribute("href")).toBe("/api/pay/download?o=one-chat&p=pay_1&k=abc&f=setup");
    const call = screen.getByRole("link", { name: /Book the call/ });
    expect(call.getAttribute("href")).toBe("/buy/live-call");
    const sight = screen.getByRole("link", { name: "Pick a time" });
    expect(sight.getAttribute("href")).toBe(
      "https://www.upnrunning.in/sight/call?utm_source=sightofanshul&utm_medium=buyer_page&utm_campaign=onechat_buyer&utm_content=order_page&utm_term=abc123def456",
    );
    const after = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect([after(link, call), after(call, sight)]).toEqual([true, true]);
    expect(screen.getByText("$1,999 for the install, plus $400 a month for support.")).toBeVisible();
    // The price never stands without its terms.
    const terms = screen.getByText(/This is the founding price/).textContent;
    for (const part of [/at least three months/, /server, database and AI bills go to you/, /case study/]) expect(terms).toMatch(part);
    expect(screen.getByText(/Every one has a link that stops them/)).toBeVisible();
    // This page's address opens the files: the payment window must not open here.
    await act(async () => void fireEvent.click(call));
    expect(calls.filter((c) => c.url === "/api/pay/order")).toEqual([]);
    expect(windows).toEqual([]);
  });

  it("shows SIGHT to a One Chat buyer also while the call is not on sale, and to no other download buyer", async () => {
    access = { status: 200, body: { state: "open", product: "one-chat", name: "Run Your Company From One Chat", files, booking: null, ref: "abc123def456" } };
    await open("/order?o=one-chat&p=pay_1&k=abc", ["one-chat"]);
    expect(await screen.findByRole("link", { name: "Pick a time" })).toBeVisible();
    expect(screen.queryByText(/Book the call/)).toBeNull();
    cleanup();
    vi.resetModules();
    access = { status: 200, body: { ...access.body, product: "comment-to-customer", name: "Comment to Customer" } };
    await open("/order?o=comment-to-customer&p=pay_1&k=abc", ["comment-to-customer"]);
    expect(await screen.findByRole("link", { name: /The setup folder/ })).toBeVisible();
    expect(screen.queryByText(/SIGHT/)).toBeNull();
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

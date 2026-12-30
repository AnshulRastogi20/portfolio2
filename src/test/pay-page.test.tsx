import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

/** The buy button, the checkout page and the buyer's page, with the server and Razorpay's window played by the test. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Rec = Record<string, any>;
let currency: "INR" | "USD";
let verified: boolean;
let testShop: boolean;
/** India, before the end of the New Year discount; and whether the server still gives it when the order is made. */
let newYear: boolean;
let granted: boolean;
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
  newYear = false;
  granted = true;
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
    if (url.startsWith("/api/pay/offers") && newYear)
      return json({ currency, offers: { "ads-with-claude": { price: "Rs 8,999", open: true, discount: { id: "new-year", name: "New Year discount", off: "20% off", until: "9 January", price: "Rs 7,199" }, add_ons: [{ id: "zero-to-50", name: "Zero to 50 Clicks a Day", line: "Unpaid visitors.", price: "Rs 1,699", total: "Rs 10,698", discounted: "Rs 8,898" }] } } });
    if (url === "/api/pay/order" && newYear) return json({ order_id: "order_1", amount: granted ? 719900 : 899900, currency, key_id: "rzp_x", name: "Kit", ...(granted && calls.at(-1)!.body!.discount ? { discounted: true } : {}) });
    if (url.startsWith("/api/pay/offers")) return json({ currency, ...(testShop ? { test: true } : {}), offers: { "reel-factory": { price: currency === "INR" ? "Rs 1,699" : "$19", open: true }, "live-call": { price: "Rs 8,999", open: true }, "ads-call": { price: "Rs 8,999", open: true }, "ads-with-claude": { price: "$99", open: true, add_ons: [{ id: "zero-to-50", name: "Zero to 50 Clicks a Day", line: "Unpaid visitors.", price: "$19", total: "$118" }] } } });
    if (url === "/api/pay/order") return json({ order_id: "order_1", amount: 169900, currency, key_id: "rzp_x", name: "The Reel Factory" });
    if (url === "/api/pay/verify") return verified ? json({ ok: true, order: "/order?o=reel-factory&p=pay_1&k=abc" }) : json({ error: "later" }, 502);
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

async function open(path: string, sold: string[] = ["reel-factory"]) {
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
          <Route path="/ads-with-claude" element={<BuyLink product="ads-with-claude">Get the ads guide</BuyLink>} />
          <Route path="*" element={<><Price product="reel-factory" /><BuyLink product="reel-factory">Get it</BuyLink></>} />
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
    await open("/reel-factory");
    expect(screen.getByText("Rs 1,699")).toBeVisible();
    await click("Get it");
    await waitFor(() => expect(windows).toHaveLength(1));
    expect(windows[0]).toMatchObject({ order_id: "order_1", currency: "INR", amount: 169900 });
    const display = windows[0].config.display;
    expect(display.sequence).toEqual(["block.upi_apps"]);
    expect(display.blocks.upi_apps.instruments[0]).toMatchObject({ method: "upi", flows: ["intent", "qr"] });
    const { body } = calls.find((c) => c.url === "/api/pay/order")!;
    expect(body).toMatchObject({ product: "reel-factory", landing_path: "/reel-factory" });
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
    await open("/reel-factory");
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
    expect(counted()).toMatchObject([{ event: "order_made", path: "/reel-factory", props: { product: "reel-factory", order: "order_1", currency: "INR" } }]);
    expect(counted()[0].visit_id).toBeTruthy();
  });

  it("shows cards first abroad", async () => {
    currency = "USD";
    await open("/reel-factory");
    expect(screen.getByText("$19")).toBeVisible();
    await click("Get it");
    await waitFor(() => expect(windows).toHaveLength(1));
    expect(windows[0].config.display.sequence).toEqual(["block.cards"]);
  });

  it("is there for everything in the test shop, on sale or not", async () => {
    testShop = true;
    await open("/reel-factory", []);
    await click("Get it");
    await waitFor(() => expect(windows).toHaveLength(1));
    cleanup();
    vi.resetModules();
    await open("/buy/reel-factory", []);
    expect(await screen.findByRole("button", { name: /Pay/ })).toBeVisible();
  });

  it("is not there for a product that cannot be delivered, and its page says so", async () => {
    await open("/reel-factory", []);
    expect(screen.queryByText("Get it")).toBeNull();
    cleanup();
    vi.resetModules();
    await open("/buy/reel-factory", []);
    expect(await screen.findByText("This is not on sale yet.")).toBeVisible();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText(/within 24 hours of paying. Your access ends when you are refunded/)).toBeVisible();
  });
});

describe("a payment", () => {
  it("that cannot be confirmed is checked again, never paid again", async () => {
    verified = false;
    await open("/buy/reel-factory");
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
    localStorage.setItem("soa.order.reel-factory", JSON.stringify({ r: paid, order: "/order?o=reel-factory&p=pay_1&k=abc" }));
    await open("/buy/reel-factory");
    expect(screen.getByText("Open my order")).toBeVisible();
    await click("Buy it again");
    expect(await screen.findByRole("button", { name: /Pay/ })).toBeVisible();
  });
});

describe("an add-on at checkout", () => {
  const SELL = ["ads-with-claude", "zero-to-50"];
  const box = () => screen.findByRole("checkbox", { name: /Add Zero to 50 Clicks a Day/ });
  const sent = () => calls.find((c) => c.url === "/api/pay/order")!.body!;

  it("is an unticked box; ticking it changes the total and the button, and only its id is sent", async () => {
    await open("/buy/ads-with-claude", SELL);
    const tick = await box();
    expect(tick).not.toBeChecked();
    expect(screen.getByRole("button", { name: "Pay $99" })).toBeVisible();
    await act(async () => void fireEvent.click(tick));
    expect(screen.getByText("Total").parentElement).toHaveTextContent("Total$118");
    expect(screen.getByText(/only the added product/)).toBeVisible();
    const button = screen.getByRole("button", { name: "Pay $118" });
    await act(async () => { fireEvent.click(button); fireEvent.click(button); });
    await waitFor(() => expect(windows).toHaveLength(1));
    expect(calls.filter((c) => c.url === "/api/pay/order")).toHaveLength(1);
    expect(sent()).toMatchObject({ product: "ads-with-claude", add_on: "zero-to-50" });
    expect(Object.keys(sent())).not.toEqual(expect.arrayContaining(["amount"]));
    // While the window is open the choice cannot change under it.
    expect(tick).toBeDisabled();
  });

  it("is not sent when it was ticked and unticked again", async () => {
    await open("/buy/ads-with-claude", SELL);
    const tick = await box();
    await act(async () => void fireEvent.click(tick));
    await act(async () => void fireEvent.click(tick));
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Pay $99" })));
    await waitFor(() => expect(windows).toHaveLength(1));
    expect(sent()).not.toHaveProperty("add_on");
  });

  it("is not offered to somebody who bought it in this browser, alone, as an add-on or in the pack", async () => {
    const link = { r: paid, order: "/order?x" };
    for (const [id, kept] of [["zero-to-50", link], ["reel-factory", { ...link, addOn: "zero-to-50" }], ["business-pack", link], ["pack-upgrade", { r: paid }]] as const) {
      localStorage.clear();
      localStorage.setItem(`soa.order.${id}`, JSON.stringify(kept));
      await open("/buy/ads-with-claude", SELL);
      expect(await screen.findByRole("button", { name: "Pay $99" }), id).toBeVisible();
      expect(screen.queryByRole("checkbox"), id).toBeNull();
      cleanup();
      vi.resetModules();
    }
  });

  it("a buy button leads to the page with the box, and opens the window itself without one", async () => {
    await open("/ads-with-claude", SELL);
    await waitFor(() => expect(screen.getByText("Get the ads guide")).not.toHaveAttribute("data-checkout"));
    const kept = fireEvent.click(screen.getByText("Get the ads guide"));
    expect(kept).toBe(true);
    expect(screen.getByText("Get the ads guide").getAttribute("href")).toBe("/buy/ads-with-claude");
    expect(calls.filter((c) => c.url === "/api/pay/order")).toEqual([]);
  });
});

describe("the New Year discount", () => {
  const SELL = ["ads-with-claude", "zero-to-50"];
  const button = (name: string) => screen.findByRole("button", { name });
  const tap = async (name: string) => { const b = await button(name); await act(async () => void fireEvent.click(b)); };
  const sent = () => calls.filter((c) => c.url === "/api/pay/order").map((c) => c.body!);
  beforeEach(() => void (newYear = true));

  it("is one tap: the full price struck through, the new one, the total and the button follow, and it comes off again", async () => {
    await open("/buy/ads-with-claude", SELL);
    expect(await button("Pay Rs 8,999")).toBeVisible();
    expect(screen.getByText("New Year discount, 20% off")).toBeVisible();
    expect(screen.getByText("Until 9 January")).toBeVisible();
    expect(document.querySelector("s")).toBeNull();
    await tap("Apply the New Year discount");
    expect(screen.getByText("New Year discount applied")).toBeVisible();
    expect(document.querySelector("s")!.textContent).toBe("Full price Rs 8,999");
    expect(await button("Pay Rs 7,199")).toBeVisible();
    await act(async () => void fireEvent.click(screen.getByRole("checkbox")));
    expect(screen.getByText("Total").parentElement).toHaveTextContent("TotalRs 8,898");
    await tap("Pay Rs 8,898");
    await waitFor(() => expect(windows).toHaveLength(1));
    expect(sent()).toEqual([expect.objectContaining({ product: "ads-with-claude", add_on: "zero-to-50", discount: true })]);
    expect(Object.keys(sent()[0])).not.toContain("amount");
    await act(async () => windows[0].modal.ondismiss());
    await tap("Remove the New Year discount");
    expect(document.querySelector("s")).toBeNull();
    await tap("Pay Rs 10,698");
    await waitFor(() => expect(windows).toHaveLength(2));
    expect(sent()[1]).not.toHaveProperty("discount");
  });

  it("never applied by itself, and not there without one", async () => {
    await open("/buy/ads-with-claude", SELL);
    await tap("Pay Rs 8,999");
    await waitFor(() => expect(windows).toHaveLength(1));
    expect(sent()[0]).not.toHaveProperty("discount");
    cleanup();
    vi.resetModules();
    newYear = false;
    await open("/buy/ads-with-claude", SELL);
    await button("Pay $99");
    expect(document.body.textContent).not.toMatch(/New Year|discount/);
  });

  it("that has ended meanwhile opens no window at another price: the page says so, and the next tap pays the full one", async () => {
    await open("/buy/ads-with-claude", SELL);
    await tap("Apply the New Year discount");
    granted = false;
    await tap("Pay Rs 7,199");
    expect(await screen.findByText(/not available any more, so nothing was charged/)).toBeVisible();
    expect(windows).toEqual([]);
    expect(screen.queryByText(/New Year discount/)).toBeNull();
    await tap("Pay Rs 8,999");
    await waitFor(() => expect(windows).toHaveLength(1));
    expect(windows[0].amount).toBe(899900);
  });

  it("is counted once when applied, and on the order that used it", async () => {
    await open("/buy/ads-with-claude", SELL);
    const { startTracking, stopTracking } = await import("@/tracking/track");
    const { flushSiteEvents } = await import("@/tracking/siteEvents");
    // Applied before the visitor allowed tracking: not counted, and it does not use up the one count.
    await tap("Apply the New Year discount");
    await tap("Remove the New Year discount");
    startTracking(() => undefined);
    await tap("Apply the New Year discount");
    await tap("Remove the New Year discount");
    await tap("Apply the New Year discount");
    await tap("Pay Rs 7,199");
    await waitFor(() => expect(windows).toHaveLength(1));
    flushSiteEvents();
    stopTracking();
    const events = calls.filter((c) => c.url.includes("/rest/v1/site_events")).flatMap((c) => c.body as unknown as Rec[]);
    expect(events.filter((e) => e.event === "discount_applied").map((e) => e.props)).toEqual([{ product: "ads-with-claude", discount: "new-year" }]);
    expect(events.find((e) => e.event === "order_made")!.props).toMatchObject({ order: "order_1", discount: "new-year" });
  });

  it("the buy button leads to it, also for somebody with nothing left to add", async () => {
    localStorage.setItem("soa.order.zero-to-50", JSON.stringify({ r: paid, order: "/order?x" }));
    await open("/ads-with-claude", SELL);
    await waitFor(() => expect(screen.getByText("Get the ads guide")).not.toHaveAttribute("data-checkout"));
    expect(fireEvent.click(screen.getByText("Get the ads guide"))).toBe(true);
    expect(sent()).toEqual([]);
  });
});

describe("the checkout of a pack upgrade", () => {
  const FROM = "o=reel-factory&p=pay_1&k=abc";

  it("shows this buyer's price and sends their order link, never a price", async () => {
    localStorage.setItem("soa.upgrade", FROM);
    upgrade.body = { offer: { price: "$60", pack: "$79", singles: "$19", least: false, count: 1, usd: 60 } };
    await open("/buy/pack-upgrade");
    const button = await screen.findByRole("button", { name: "Pay $60" });
    expect(calls.find((c) => c.url.startsWith("/api/pay/upgrade"))!.url).toBe(`/api/pay/upgrade?${FROM}`);
    expect(screen.getByText(/closes only the pack/)).toBeVisible();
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
  const files = [{ id: "setup", label: "The setup folder", name: "reel-factory.zip" }];

const after = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
  const NEXT: Rec = { "ads-call": null, "ads-with-claude": "ads-call", "business-pack": "live-call", "pack-upgrade": "live-call", "live-call": null };
  const order = (product: string, more: Rec = {}) => ({ status: 200, body: { state: "open", product, name: product, items: [product], files, booking: null, ref: "abc123def456", next: product in NEXT ? NEXT[product] : "business-pack", ...more } });
  const SIXTY = { price: "$60", pack: "$79", singles: "$19", least: false, count: 1, usd: 60, mailbox: false };

  it("gives a single product's buyer the files, then the pack as the one next offer, and no SIGHT", async () => {
    access = order("reel-factory");
    upgrade.body = { offer: SIXTY };
    await open("/order?o=reel-factory&p=pay_1&k=abc", ["reel-factory", "live-call", "business-pack"]);
    const link = await screen.findByRole("link", { name: /The setup folder/ });
    expect(link.getAttribute("href")).toBe("/api/pay/download?o=reel-factory&p=pay_1&k=abc&f=setup");
    const pack = await screen.findByRole("link", { name: "Get the pack for $60" });
    expect(after(link, pack)).toBe(true);
    expect(screen.queryByRole("link", { name: /Book the call/ })).toBeNull();
    const words = pack.closest(".panel")!.textContent!;
    for (const part of [/for \$60 more/, /other four products and The Missing Pieces/, /costs \$79. Your product cost \$19/, /24 hours from this payment/, /closes only the pack/]) expect(words).toMatch(part);
    expect(words).toMatch(/Bought another product before, with the same email address\? Open this page from the link in your email/);
    expect(words).not.toMatch(/install|operator|hurry|only today|[\u2013\u2014]/i);
    expect(document.querySelector('a[href*="sight/call"]')).toBeNull();
    // This page's address opens the files: the payment window must not open here, and the address goes to the checkout only through storage.
    expect(pack.getAttribute("href")).toBe("/buy/pack-upgrade");
    expect(localStorage.getItem("soa.upgrade")).toBe("o=reel-factory&p=pay_1&k=abc");
    expect(calls.filter((c) => c.url === "/api/pay/order")).toEqual([]);
    expect(windows).toEqual([]);
  });

  it("offers the ads kit's buyer the ads call, with a no beside the yes that lasts", async () => {
    access = order("ads-with-claude");
    upgrade.body = { offer: SIXTY };
    await open("/order?o=ads-with-claude&p=pay_1&k=abc", ["ads-with-claude", "live-call", "ads-call", "business-pack"]);
    const yes = await screen.findByRole("link", { name: /Book the call for Rs 8,999/ });
    expect(yes.getAttribute("href")).toBe("/buy/ads-call");
    const words = yes.closest(".panel")!.textContent!;
    for (const part of [/first ads check together/, /one hour, one to one/, /one thing to change next, or a date to look again/, /comes off its price/]) expect(words).toMatch(part);
    expect(document.body.textContent).not.toContain("First Job Call");
    const no = screen.getByRole("button", { name: "No thanks" });
    expect(no.parentElement).toBe(yes.parentElement);
    expect([yes, no].map((b) => b.classList.contains("btn") && !b.classList.contains("btn-sm"))).toEqual([true, true]);
    expect(yes.closest(".panel")!.textContent).not.toMatch(/hurry|only today|last chance|expires|left/i);
    expect(screen.queryByText(/Get the pack/)).toBeNull();
    await act(async () => void fireEvent.click(no));
    expect(screen.queryByText(/Book the call/)).toBeNull();
    cleanup();
    vi.resetModules();
    await open("/order?o=ads-with-claude&p=pay_1&k=abc", ["ads-call"]);
    expect(await screen.findByRole("link", { name: /The setup folder/ })).toBeVisible();
    expect(screen.queryByText(/Book the call/)).toBeNull();
  });

  it("offers a buyer of another product the First Job Call while the pack is closed", async () => {
    access = order("reel-factory", { next: "live-call" });
    await open("/order?o=reel-factory&p=pay_1&k=abc", ["live-call", "ads-call"]);
    const yes = await screen.findByRole("link", { name: /Book the call for Rs 8,999/ });
    expect(yes.getAttribute("href")).toBe("/buy/live-call");
    expect(yes.closest(".panel")!.textContent).toContain("The First Job Call: one hour, one to one. You share your screen and we get one job working in your own Claude");
    expect(document.body.textContent).not.toMatch(/ads c(all|heck)/i);
  });

  it("does not offer a call that this browser has bought already", async () => {
    // Either call counts, whichever one this page would offer.
    for (const had of ["ads-call", "live-call"])
      for (const [bought, next] of [["ads-with-claude", "ads-call"], ["reel-factory", "live-call"]]) {
        localStorage.setItem(`soa.order.${had}`, JSON.stringify({ r: paid, order: "/order?x" }));
        access = order(bought, { next });
        await open(`/order?o=${bought}&p=pay_1&k=abc`, ["ads-call", "live-call"]);
        expect(await screen.findByRole("link", { name: /The setup folder/ })).toBeVisible();
        expect(screen.queryByText(/Book the call/), `${had}, ${next}`).toBeNull();
        cleanup();
        vi.resetModules();
        localStorage.clear();
      }
  });

  it("shows the files of both products, says how each goes back, and which one was refunded", async () => {
    const two = [{ id: "guide", label: "The guide", name: "a.zip", of: "Ads" }, { id: "zero-to-50.guide", label: "The guide", name: "b.zip", of: "Zero" }];
    access = order("ads-with-claude", { items: ["ads-with-claude", "zero-to-50"], files: two });
    await open("/order?o=ads-with-claude&p=pay_1&k=abc", []);
    const links = await screen.findAllByRole("link", { name: /Download/ });
    expect(links.map((l) => l.getAttribute("href")!.split("&f=")[1])).toEqual(["guide", "zero-to-50.guide"]);
    expect(links[1]).toHaveTextContent("Zero");
    expect(screen.getByText(/A refund of the added product closes only that one/)).toBeVisible();
    cleanup();
    vi.resetModules();
    access = order("ads-with-claude", { closed: "Zero to 50 Clicks a Day" });
    await open("/order?o=ads-with-claude&p=pay_1&k=abc", []);
    expect(await screen.findByText("Zero to 50 Clicks a Day was refunded, so its files are closed.")).toBeVisible();
  });

  it("says which emails this buyer may get, and promises none", async () => {
    const start = "one on getting started, ";
    const rest = "one about the First Job Call and one about SIGHT.";
    const single = `I may also send you up to four emails over about ten days: ${start}one about The All-in-One Business Pack, ${rest} If you buy the pack later, its own emails take over from there. Every one has a link that stops them.`;
    const pack = `I may also send you up to three emails over about ten days: ${start}${rest} Every one has a link that stops them.`;
    const call = "I may also send you one email about SIGHT, the day after your call. It has a link that stops these emails.";
    const singles = ["ai-product", "reel-factory", "comment-to-customer", "zero-to-50", "ads-with-claude"];
    const kit = (s: string) => (s === "ads-with-claude" ? single.replace("First Job Call", "First Ads Call") : single);
    for (const [id, line] of [...singles.map((s) => [s, kit(s)]), ["business-pack", pack], ["pack-upgrade", pack], ["live-call", call], ["ads-call", call]]) {
      access = order(id);
      await open(`/order?o=${id}&p=pay_1&k=abc`, ["business-pack"]);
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
    expect(words).toMatch(/the three products you don't have, and The Missing Pieces/);
    expect(words).toMatch(/Your 2 products cost Rs 3,998/);
    expect(words).not.toMatch(/Bought another product before/);
    expect(words).not.toMatch(/One Chat|film/);
    cleanup();
    vi.resetModules();
    upgrade.body = { offer: { price: "$15", pack: "$79", singles: "$103", least: true, count: 5, usd: 15 } };
    await open("/order?o=zero-to-50&p=pay_1&k=abc", []);
    const least = (await screen.findByRole("link", { name: "Get the pack for $15" })).closest(".panel")!.textContent!;
    expect(least).toMatch(/You get The Missing Pieces/);
    expect(least).toMatch(/With what you already own, you pay \$15/);
    expect(least).not.toContain("$103");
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
      for (const part of [/only after everything we agreed is set up and you're happy/, /stop it any month/, /For 90 days from the day you pay, for any reason/, /server, database and AI bills go to you/, /case study/]) expect(terms).toMatch(part);
      expect(terms).not.toMatch(/at least (three|3) months/i);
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
    access = order("live-call", { booking: "https://www.socioverse.io/b?payment_id=pay_1" });
    await open("/order?o=live-call&p=pay_1&k=abc", ["live-call"]);
    expect((await screen.findByRole("link", { name: "Pick a time" })).getAttribute("href")).toContain("payment_id=pay_1");
    expect(screen.queryByText(/Book the call/)).toBeNull();
    expect(screen.getByText("If you later buy SIGHT, what you paid for this call comes off its price. A refunded call gives no credit.")).toBeVisible();
  });

  it("gives an ads call buyer the booking, what to have ready and its own terms, and no empty list of files", async () => {
    access = order("ads-call", { name: "First Ads Call", files: [], booking: "https://www.socioverse.io/b?payment_id=pay_1" });
    await open("/order?o=ads-call&p=pay_1&k=abc", ["live-call", "ads-call"]);
    expect((await screen.findByRole("link", { name: "Pick a time" })).getAttribute("href")).toContain("payment_id=pay_1");
    expect(screen.getByText("Paid. Now pick your hour.")).toBeVisible();
    const words = document.body.textContent!;
    for (const part of ["It is not part of this call. If you don't have it yet, you need it before we talk.", "Your own order list", "Ads Manager open", "A Claude account. A normal chat is enough", "never ask for a password", "what you paid for this call comes off its price", "Full refund if you don't have one thing to change next"]) expect(words).toContain(part);
    expect(words).not.toMatch(/Included with your call|setup|First Job Call|Download/);
    expect(document.querySelector('ul:empty, [data-place="call step"]')).toBeNull();
    expect(screen.getByRole("link", { name: "Book the free 15-minute call" }).getAttribute("href")).toContain("utm_campaign=adscall_buyer");
  });

  it("says a test order is one, and offers no booking", async () => {
    access = order("live-call", { test: true });
    await open("/order?o=live-call&p=pay_1&k=abc");
    expect(await screen.findByText("Test order. Nothing was bought.")).toBeVisible();
    expect(screen.queryByText(/pick your hour/)).toBeNull();
    expect(screen.queryByText("Pick a time")).toBeNull();
  });

  it("is closed after a refund and for a broken link", async () => {
    access = { status: 403, body: { state: "refunded" } };
    await open("/order?o=reel-factory&p=pay_1&k=abc");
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
    expect([isPrivatePath("/order"), isPrivatePath("/unsubscribe"), isPrivatePath("/orders-of-magnitude"), isPrivatePath("/buy/reel-factory")]).toEqual([true, true, false, false]);
  });
});

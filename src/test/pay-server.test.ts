import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as access } from "../../api/pay/access.js";
import { GET as download } from "../../api/pay/download.js";
import { GET as offers } from "../../api/pay/offers.js";
import { POST as makeOrder } from "../../api/pay/order.js";
import { POST as testRefund } from "../../api/pay/test-refund.js";
import { POST as verify } from "../../api/pay/verify.js";
import { POST as unsubscribe } from "../../api/unsubscribe.js";
import { CATALOGUE, currencyFor, onSale } from "../../server/pay/catalogue.js";
import { orderNotes } from "../../server/pay/rules.js";
import { PRODUCTS_FOR_SALE } from "@/lib/productsForSale";
import { refundLine } from "@/lib/saleTerms";

/** The whole sale against a stand-in for Razorpay, the CRM and the file store, which keep what they were sent. */
const SECRET = "test-secret";
const SITE = "https://www.sightofanshul.com";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Rec = Record<string, any>;
let orders: Record<string, Rec>;
let payments: Record<string, Rec>;
let crm: Rec[];
let signed: string[];
let uploads: string[];
let razorpayDown: number;
let busyFor: number;
let asked: number;
let crmStatus: number;

/** Changes the catalogue for one test; `asShipped` puts back what is in the file. */
let undo: (() => void)[] = [];
const set = (p: Rec, key: string, value: unknown) => {
  const was = p[key];
  undo.push(() => void (p[key] = was));
  p[key] = value;
};
const asShipped = () => {
  undo.reverse().forEach((fn) => fn());
  undo = [];
};

const reply = (body: unknown, status = 200) => Promise.resolve(Response.json(body, { status }));

beforeEach(() => {
  orders = {};
  payments = {};
  crm = [];
  signed = [];
  uploads = [];
  razorpayDown = 0;
  busyFor = 0;
  asked = 0;
  crmStatus = 200;
  vi.stubEnv("RAZORPAY_KEY_ID", "rzp_live_x");
  vi.stubEnv("RAZORPAY_KEY_SECRET", SECRET);
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "store-key");
  vi.stubEnv("SITE_INTAKE_KEY", "site-key");
  // jsdom has its own AbortSignal, without the timeout the server uses.
  vi.stubGlobal("AbortSignal", { timeout: () => undefined });
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  for (const p of Object.values(CATALOGUE)) set(p, "sellable", true);
  vi.stubGlobal("fetch", (url: string, init: RequestInit = {}) => {
    const [, host, path] = url.match(/^https:\/\/([^/]+)(.*)$/)!;
    if (path === "/storage/v1/object/paid-products/test/test-file.txt") {
      uploads.push(String(init.body));
      return reply({});
    }
    const body = init.body ? JSON.parse(String(init.body)) : null;
    if (host === "api.razorpay.com") {
      asked++;
      if (busyFor-- > 0) return reply({}, 429);
      if (razorpayDown) return reply({}, razorpayDown);
      const [, , kind, id, action] = path.split("/");
      if (kind === "orders" && init.method === "POST") {
        const o = { id: `order_${Object.keys(orders).length + 1}`, ...body, status: "created" };
        orders[o.id] = o;
        return reply(o);
      }
      if (kind === "orders") return orders[id] ? reply(orders[id]) : reply({}, 404);
      if (action === "refund") {
        payments[id] = { ...payments[id], status: "refunded", refund_status: "full" };
        return reply({ id: "rfnd_1", status: "processed" });
      }
      if (action === "capture") payments[id] = { ...payments[id], status: "captured" };
      return payments[id] ? reply(payments[id]) : reply({}, 404);
    }
    if (path.endsWith("/growth-intake")) {
      crm.push({ key: (init.headers as Rec)["x-site-key"], ...body });
      return reply({}, crmStatus);
    }
    signed.push(path);
    return reply({ signedURL: `${path.replace("/storage/v1", "")}?token=t` });
  });
});
afterEach(() => {
  asShipped();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const post = (path: string, body: unknown, headers: Rec = {}) =>
  new Request(`${SITE}${path}`, { method: "POST", headers: { origin: SITE, host: "www.sightofanshul.com", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
const get = (path: string, headers: Rec = {}) => new Request(`${SITE}${path}`, { headers });
const sign = (order: string, payment: string, secret = SECRET) => createHmac("sha256", secret).update(`${order}|${payment}`).digest("hex");

/** Orders a product and pays for it; `change` is what the payment says instead. */
async function pay(product: string, country: string, change: Rec = {}, sent: Rec = {}) {
  const res = await makeOrder(post("/api/pay/order", { product, ...sent }, { "x-vercel-ip-country": country }));
  const order = (await res.json()) as Rec;
  if (!order.order_id) throw new Error(`no order: ${res.status} ${order.error}`);
  const id = "pay_ABC12345";
  payments[id] = { id, order_id: order.order_id, amount: order.amount, currency: order.currency, status: "authorized", refund_status: null, email: "buyer@example.com", contact: "+919999999999", ...change };
  return { order, id, proof: { product, order_id: order.order_id, payment_id: id, signature: sign(order.order_id, id) } };
}
const check = (proof: Rec) => verify(post("/api/pay/verify", proof, { "x-forwarded-for": "203.0.113.9, 10.0.0.1", "user-agent": "Test/1" }));

const PRICES: [string, number, number][] = [
  ["one-chat", 1900, 169900],
  ["ai-product", 2500, 229900],
  ["reel-factory", 1900, 169900],
  ["comment-to-customer", 1500, 139900],
  ["zero-to-50", 1900, 169900],
  ["ads-with-claude", 2500, 229900],
  ["business-pack", 7900, 719900],
  ["live-call", 9900, 899900],
];

describe("a sale, from order to file", () => {
  it.each(PRICES.flatMap(([id, usd, inr]) => [[id, "US", "USD", usd], [id, "IN", "INR", inr]] as [string, string, string, number][]))(
    "%s from %s is charged in %s and delivered",
    async (id, country, currency, amount) => {
      const { order, proof } = await pay(id, country, {}, { utm_source: "meta", fbclid: "CLICK" });
      expect([order.amount, order.currency, order.key_id]).toEqual([amount, currency, "rzp_live_x"]);
      expect(orders[order.order_id].notes).toEqual({ offer: `soa-${id}`, utm_source: "meta", fbclid: "CLICK" });

      const { ok, order: link } = await (await check(proof)).json();
      expect(ok).toBe(true);
      expect(payments.pay_ABC12345.status).toBe("captured");
      expect(crm).toEqual([
        {
          key: "site-key", kind: "soa_payment", product_id: id, provider: "razorpay", offer: `soa-${id}`, utm_source: "meta", fbclid: "CLICK",
          order_id: order.order_id, payment_id: "pay_ABC12345", signature: proof.signature, amount_minor: amount, currency, status: "captured",
          email: "buyer@example.com", phone: "+919999999999", ip: "203.0.113.9", user_agent: "Test/1", purchase_event_id: "purchase-pay_ABC12345",
        },
      ]);

      const query = link.split("?")[1];
      const page = await (await access(get(`/api/pay/access?${query}`))).json();
      expect(page.files.length).toBe(CATALOGUE[id].files.length);
      // What the CRM's database gives for this payment id: left(encode(sha256('pay_ABC12345'), 'hex'), 12), read from Postgres.
      expect(page.ref).toBe("c0691ff5bf13");
      expect(page.booking).toBe(id === "live-call" ? "https://www.socioverse.io/planet/anshulrastogi/book/live-setup-call?payment_id=pay_ABC12345&email=buyer%40example.com" : null);
      for (const f of page.files) {
        const res = await download(get(`/api/pay/download?${query}&f=${f.id}`));
        expect(res.status).toBe(302);
        expect(res.headers.get("location")).toMatch(/\/object\/sign\/paid-products\/.+\?token=t&download=/);
      }
      expect(uploads).toEqual([]);
      expect(signed).toEqual(CATALOGUE[id].files.map((f) => `/storage/v1/object/sign/paid-products/${f.path}`));
    },
  );

  it("takes no price or currency from the browser", async () => {
    const { order } = await pay("ai-product", "US", {}, { amount: 100, currency: "INR", minor: 1 });
    expect([order.amount, order.currency]).toEqual([2500, "USD"]);
  });

  it("waits and asks again when Razorpay has too many requests, and gives up after a few", async () => {
    vi.spyOn(Math, "random").mockReturnValue(-0.49);
    busyFor = 3;
    expect((await pay("one-chat", "IN")).order.amount).toBe(169900);
    expect([asked, Object.keys(orders).length]).toEqual([4, 1]);
    busyFor = 99;
    asked = 0;
    expect((await makeOrder(post("/api/pay/order", { product: "one-chat" }))).status).toBe(502);
    expect(asked).toBe(4);
    // Any other refusal is final.
    busyFor = 0;
    asked = 0;
    razorpayDown = 400;
    expect((await makeOrder(post("/api/pay/order", { product: "one-chat" }))).status).toBe(502);
    expect(asked).toBe(1);
  });

  it("serves the buyer when the CRM is down, and files a repeat the same way", async () => {
    crmStatus = 500;
    const { proof } = await pay("one-chat", "IN");
    const first = await (await check(proof)).json();
    expect(first.ok).toBe(true);
    expect(crm).toHaveLength(2);
    expect(await (await check(proof)).json()).toEqual(first);
  });

  it("on the live site is never marked as a test", async () => {
    expect((await check((await pay("one-chat", "IN")).proof)).status).toBe(200);
    expect(crm).toHaveLength(1);
    expect(crm[0]).not.toHaveProperty("test");
  });
});

/** The live build at any other address: pretend money only (docs/checkout.md). */
describe("the test shop", () => {
  const TEST = "https://soa.upnrunning0.workers.dev";
  const there = (path: string, body?: unknown, headers: Rec = {}) =>
    new Request(`${TEST}${path}`, { method: body ? "POST" : "GET", headers: { origin: TEST, host: "soa.upnrunning0.workers.dev", ...headers }, body: body ? JSON.stringify(body) : undefined });
  beforeEach(() => {
    asShipped();
    vi.stubEnv("RAZORPAY_TEST_KEY_ID", "rzp_test_x");
    vi.stubEnv("RAZORPAY_TEST_KEY_SECRET", "pretend");
  });

  it.each(PRICES.flatMap(([id, USD, INR]) => [[id, "USD", USD], [id, "INR", INR]] as [string, string, number][]))(
    "sells %s in %s for pretend money, hands out only the test file, and closes on a refund",
    async (product, currency, amount) => {
      const order = await (await makeOrder(there("/api/pay/order", { product, currency, fbclid: "CLICK" }))).json();
      expect([order.amount, order.currency, order.key_id]).toEqual([amount, currency, "rzp_test_x"]);
      payments.pay_TEST12345 = { id: "pay_TEST12345", order_id: order.order_id, amount, currency, status: "captured", refund_status: null, email: "me@example.com" };
      const proof = { product, order_id: order.order_id, payment_id: "pay_TEST12345", signature: sign(order.order_id, "pay_TEST12345", "pretend") };
      const { order: link } = await (await verify(there("/api/pay/verify", proof))).json();
      expect(crm).toHaveLength(1);
      expect(crm[0]).toMatchObject({ test: true, product_id: product, amount_minor: amount, currency, fbclid: "CLICK", purchase_event_id: "purchase-pay_TEST12345" });

      const query = link.split("?")[1];
      // The owner's hour is real, so pretend money never reaches the booking page.
      const page = await (await access(there(`/api/pay/access?${query}`))).json();
      expect([page.state, page.test, page.booking]).toEqual(["open", true, null]);
      const file = `/api/pay/download?${query}&f=${CATALOGUE[product].files[0].id}`;
      expect((await download(there(file))).status).toBe(302);
      expect(signed).toEqual(["/storage/v1/object/sign/paid-products/test/test-file.txt"]);
      expect(uploads).toEqual([expect.stringContaining("test shop's file")]);
      expect((await (await testRefund(there(`/api/pay/test-refund?${query}`, {}))).json()).status).toBe("processed");
      expect((await download(there(file))).status).toBe(403);
      // The live site does not know this order, and a real order's link opens nothing here.
      expect((await access(get(`/api/pay/access?${query}`))).status).toBe(403);
    },
  );

  it("is the only place pretend money works, and never takes real money", async () => {
    const opened = async (request: Request) => (await (await offers(request)).json()) as Rec;
    expect((await opened(there("/api/pay/offers"))).test).toBe(true);
    expect(await opened(get("/api/pay/offers"))).not.toHaveProperty("test");
    // The live site: nothing on sale, no test refund, and test keys put there by mistake count as none.
    expect((await makeOrder(post("/api/pay/order", { product: "one-chat" }))).status).toBe(409);
    expect((await testRefund(get("/api/pay/test-refund"))).status).toBe(404);
    set(CATALOGUE["one-chat"], "sellable", true);
    vi.stubEnv("RAZORPAY_KEY_ID", "rzp_test_x");
    expect((await makeOrder(post("/api/pay/order", { product: "one-chat" }))).status).toBe(503);
    // Any other address: live keys are never used, not even when they are all there is.
    vi.stubEnv("RAZORPAY_KEY_ID", "rzp_live_x");
    for (const id of ["", "rzp_live_x"]) {
      vi.stubEnv("RAZORPAY_TEST_KEY_ID", id);
      expect((await makeOrder(there("/api/pay/order", { product: "one-chat" }))).status).toBe(503);
    }
    expect(orders).toEqual({});
  });
});

describe("a payment is refused", () => {
  const refused = async (proof: Rec) => {
    const res = await check(proof);
    expect(res.status).toBe(400);
    expect(crm).toEqual([]);
    return (await res.json()).error;
  };

  it.each([
    ["a smaller amount", { amount: 100 }],
    ["another currency", { currency: "INR" }],
    ["a failed status", { status: "failed" }],
    ["another order", { order_id: "order_other" }],
  ])("for %s", async (_, change) => {
    expect(await refused((await pay("one-chat", "US", change)).proof)).toMatch(/does not match/);
  });

  it("when the order itself was made at the wrong price or currency", async () => {
    const { proof, order } = await pay("one-chat", "US");
    for (const change of [{ amount: 100 }, { currency: "INR" }]) {
      orders[order.order_id] = { ...orders[order.order_id], amount: 1900, currency: "USD", ...change };
      payments.pay_ABC12345 = { ...payments.pay_ABC12345, amount: 1900, currency: "USD", ...change };
      expect(await refused(proof)).toMatch(/does not match/);
    }
  });

  it("with a wrong signature, before Razorpay is asked", async () => {
    const { proof } = await pay("one-chat", "US");
    razorpayDown = 500;
    for (const signature of [sign(proof.order_id, proof.payment_id, "other"), sign("order_9", proof.payment_id), "x"])
      expect(await refused({ ...proof, signature })).toMatch(/could not be verified/);
  });

  it("for another product, even at the same price, and for another site's order", async () => {
    const { proof, order } = await pay("one-chat", "US");
    expect(await refused({ ...proof, product: "reel-factory" })).toMatch(/does not match/);
    expect(await refused({ ...proof, product: "constructor" })).toMatch(/does not match/);
    orders[order.order_id].notes = { offer: "copy-my-ai-setup" };
    expect(await refused(proof)).toMatch(/does not match/);
    orders[order.order_id].notes = [];
    expect(await refused(proof)).toMatch(/does not match/);
  });

  it("from another website, or as something that is not an order", async () => {
    expect((await makeOrder(post("/api/pay/order", { product: "one-chat" }, { origin: "https://evil.example" }))).status).toBe(403);
    expect((await verify(post("/api/pay/verify", {}, { origin: "https://evil.example" }))).status).toBe(403);
    expect((await makeOrder(post("/api/pay/order", "[1]"))).status).toBe(400);
    expect((await makeOrder(post("/api/pay/order", { product: "x".repeat(7000) }))).status).toBe(413);
    expect((await makeOrder(post("/api/pay/order", { product: "toString" }))).status).toBe(404);
    expect(orders).toEqual({});
  });
});

describe("stopping the emails after a purchase", () => {
  it("hands the token to the CRM without any key, also from a mail app that sends no origin", async () => {
    vi.stubEnv("SITE_INTAKE_KEY", "");
    const res = await unsubscribe(new Request(`${SITE}/api/unsubscribe?u=tok-1`, { method: "POST", body: "List-Unsubscribe=One-Click" }));
    expect([res.status, await res.json()]).toEqual([200, { state: "stopped" }]);
    expect(crm).toEqual([{ key: undefined, kind: "upsell_unsubscribe", token: "tok-1" }]);
  });

  it.each([[404, 404, "unknown"], [400, 404, "unknown"], [401, 503, "unavailable"], [500, 503, "unavailable"]])("a %s from the CRM (401: its half is not live yet) is never shown as stopped", async (from, status, state) => {
    crmStatus = from;
    const res = await unsubscribe(post("/api/unsubscribe?u=tok-1", {}));
    expect([res.status, await res.json()]).toEqual([status, { state }]);
  });
});

describe("a buyer's link", () => {
  const link = async (id = "one-chat") => new URLSearchParams((await (await check((await pay(id, "US")).proof)).json()).order.split("?")[1]);
  const both = async (q: URLSearchParams) => [(await access(get(`/api/pay/access?${q}`))).status, (await download(get(`/api/pay/download?${q}&f=setup`))).status];

  it("closes after a full refund and stays open after a partial one", async () => {
    const q = await link();
    payments.pay_ABC12345.refund_status = "partial";
    expect(await both(q)).toEqual([200, 302]);
    signed = [];
    for (const change of [{ refund_status: "full" }, { status: "refunded" }]) {
      payments.pay_ABC12345 = { ...payments.pay_ABC12345, refund_status: null, status: "captured", ...change };
      expect(await both(q)).toEqual([403, 403]);
    }
    expect((await (await access(get(`/api/pay/access?${q}`))).json())).toEqual({ state: "refunded" });
    expect(signed).toEqual([]);
  });

  it("opens only its own product and payment", async () => {
    const q = await link();
    for (const [key, value] of [["o", "reel-factory"], ["o", "nope"], ["p", "pay_OTHER123"], ["k", "0".repeat(64)], ["k", ""]]) {
      const changed = new URLSearchParams(q);
      changed.set(key, value);
      expect(await both(changed)).toEqual([403, 403]);
    }
    expect((await download(get(`/api/pay/download?${q}&f=playbook`))).status).toBe(404);
    expect(signed).toEqual([]);
  });

  it("lets a buyer in while Razorpay is down, keeps everyone out when it refuses for good, and logs both", async () => {
    const q = await link();
    for (razorpayDown of [503, 429]) expect(await both(q)).toEqual([200, 302]);
    signed = [];
    for (razorpayDown of [401, 404]) expect(await both(q)).toEqual([503, 503]);
    expect(signed).toEqual([]);
    const logged = vi.mocked(console.error).mock.calls.map((c) => String(c[0]));
    expect(logged[0]).toMatch(/^soa refund state not read/);
    expect(logged.at(-1)).toMatch(/BROKEN, buyer kept out/);
  });
});

describe("what is on sale", () => {
  it("shows the currency that will be charged, and follows the country on the live site", async () => {
    const shown = async (country: string, q = "") => (await offers(get(`/api/pay/offers${q}`, { "x-vercel-ip-country": country }))).json();
    expect((await shown("IN")).offers["one-chat"].price).toBe("Rs 1,699");
    expect((await shown("US")).offers["live-call"].price).toBe("$99");
    expect((await shown("US", "?currency=INR")).currency).toBe("USD");
    expect([currencyFor(null, null, false), currencyFor("in", null, false)]).toEqual(["USD", "INR"]);
  });

  it("offers nothing while a key is missing, and never a call without its booking", async () => {
    set(CATALOGUE["live-call"], "booking", null);
    const open = async () => Object.entries((await (await offers(get("/api/pay/offers"))).json()).offers as Rec).filter(([, o]) => o.open).map(([id]) => id);
    expect(await open()).toEqual(["one-chat", "ai-product", "reel-factory", "comment-to-customer", "zero-to-50", "ads-with-claude", "business-pack"]);
    expect((await makeOrder(post("/api/pay/order", { product: "live-call" }))).status).toBe(409);
    for (const name of ["RAZORPAY_KEY_SECRET", "SUPABASE_SERVICE_ROLE_KEY", "SITE_INTAKE_KEY"]) {
      vi.stubEnv(name, "");
      expect(await open()).toEqual([]);
      expect((await makeOrder(post("/api/pay/order", { product: "one-chat" }))).status).toBe(503);
      vi.stubEnv(name, "x");
    }
  });

  it("refuses an order for a product that is not sellable", async () => {
    asShipped();
    for (const p of PRODUCTS_FOR_SALE) if (!onSale(CATALOGUE[p.id])) expect((await makeOrder(post("/api/pay/order", { product: p.id }))).status).toBe(409);
    expect(orders).toEqual({});
  });

  it("agrees with the site: same products, same dollar prices, a buy button only for what is sellable", () => {
    asShipped();
    expect(PRODUCTS_FOR_SALE.map((p) => p.id)).toEqual(Object.keys(CATALOGUE));
    for (const p of PRODUCTS_FOR_SALE) {
      const c = CATALOGUE[p.id];
      expect([p.name, p.price * 100, p.priceInr * 100, p.checkoutUrl]).toEqual([c.name, c.minor.USD, c.minor.INR, onSale(c) ? `/buy/${p.id}` : null]);
    }
    for (const [id, USD, INR] of PRICES) expect(CATALOGUE[id].minor).toEqual({ USD, INR });
  });

  it("needs the terms and refund pages before anything is sold", async () => {
    asShipped();
    const { ROUTE_PATHS } = await import("@/lib/routes");
    if (Object.values(CATALOGUE).some(onSale)) expect(ROUTE_PATHS).toEqual(expect.arrayContaining(["/terms", "/refund-policy"]));
  });

  it("promises a refund within 24 hours with access ending, and the call its own rule", () => {
    for (const p of PRODUCTS_FOR_SALE.filter((x) => x.id !== "live-call")) expect(refundLine(p.id)).toBe("Full refund if you ask within 24 hours of paying. Your access ends when you are refunded.");
    expect(refundLine("live-call")).toMatch(/cancel at least 24 hours before/);
  });

  it("keeps every paid file out of this public repo", async () => {
    const { execFileSync } = await import("node:child_process");
    const tracked = execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { encoding: "utf8" }).split("\n").map((f) => f.split("/").pop());
    const paid = Object.values(CATALOGUE as Record<string, { files: { name: string; path: string }[] }>).flatMap((p) => p.files.flatMap((f) => [f.name, f.path.split("/").pop()]));
    expect(tracked.filter((f) => paid.includes(f))).toEqual([]);
    expect(tracked.filter((f) => /\.zip$/i.test(f ?? ""))).toEqual([]);
  });
});

describe("order notes", () => {
  it("keep known tags only, cut long names and leave out a click id that would not fit", () => {
    const notes = orderNotes("one-chat", { utm_campaign: "c".repeat(300), fbclid: "f".repeat(257), fbp: " fb.1 ", offer: "x", amount: 1, ad_id: 5 });
    expect(notes).toEqual({ offer: "soa-one-chat", utm_campaign: "c".repeat(200), fbp: "fb.1" });
  });
});

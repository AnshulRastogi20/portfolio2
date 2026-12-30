import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as access } from "../../api/pay/access.js";
import { GET as download } from "../../api/pay/download.js";
import { GET as offers } from "../../api/pay/offers.js";
import { POST as makeOrder } from "../../api/pay/order.js";
import { POST as testRefund } from "../../api/pay/test-refund.js";
import { GET as upgrade } from "../../api/pay/upgrade.js";
import { POST as verify } from "../../api/pay/verify.js";
import { POST as unsubscribe } from "../../api/unsubscribe.js";
import { CALLS, CATALOGUE, currencyFor, onSale, SINGLES, upgradeMinor } from "../../server/pay/catalogue.js";
import { countedNote, orderKey, orderNotes } from "../../server/pay/rules.js";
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
/** What the CRM says a buyer may count (growth_pack_upgrade_basis there), and what it was asked. */
let basis: { basis: { product: string; payment_id: string }[]; packs: string[]; mailbox?: boolean } | null;
let basisAsked: Rec[];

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
  basis = null;
  basisAsked = [];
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
      if (path.startsWith("/v1/orders?")) {
        const receipt = new URLSearchParams(path.split("?")[1]).get("receipt");
        return reply({ items: Object.values(orders).filter((o) => o.receipt === receipt) });
      }
      const [, , kind, id, action] = path.split("/");
      if (kind === "orders" && init.method === "POST") {
        const o = { id: `order_${Object.keys(orders).length + 1}`, ...body, status: "created" };
        orders[o.id] = o;
        return reply(o);
      }
      if (kind === "orders") return orders[id] ? reply(orders[id]) : reply({}, 404);
      if (action === "refund") {
        const back = (payments[id].amount_refunded ?? 0) + body.amount;
        const full = back === payments[id].amount;
        payments[id] = { ...payments[id], amount_refunded: back, refund_status: full ? "full" : "partial", ...(full ? { status: "refunded" } : {}) };
        return reply({ id: "rfnd_1", status: "processed" });
      }
      if (action === "capture") payments[id] = { ...payments[id], status: "captured" };
      return payments[id] ? reply(payments[id]) : reply({}, 404);
    }
    if (path.endsWith("/growth-intake")) {
      if (body.kind === "soa_upgrade_basis") {
        basisAsked.push(body);
        return basis ? reply({ mailbox: Boolean(body.mail_key), ...basis }) : reply({}, crmStatus === 200 ? 404 : crmStatus);
      }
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
  ["ai-product", 2500, 229900],
  ["reel-factory", 1900, 169900],
  ["comment-to-customer", 1500, 139900],
  ["zero-to-50", 1900, 169900],
  ["ads-with-claude", 9900, 899900],
  ["business-pack", 7900, 719900],
  ["live-call", 9900, 899900],
  ["ads-call", 9900, 899900],
];
const BOOKINGS: Rec = { "live-call": "live-setup-call", "ads-call": "first-ads-call" };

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
      expect(page.booking).toBe(BOOKINGS[id] ? `https://www.socioverse.io/planet/anshulrastogi/book/${BOOKINGS[id]}?payment_id=pay_ABC12345&email=buyer%40example.com` : null);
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
    expect((await pay("reel-factory", "IN")).order.amount).toBe(169900);
    expect([asked, Object.keys(orders).length]).toEqual([4, 1]);
    busyFor = 99;
    asked = 0;
    expect((await makeOrder(post("/api/pay/order", { product: "reel-factory" }))).status).toBe(502);
    expect(asked).toBe(4);
    // Any other refusal is final.
    busyFor = 0;
    asked = 0;
    razorpayDown = 400;
    expect((await makeOrder(post("/api/pay/order", { product: "reel-factory" }))).status).toBe(502);
    expect(asked).toBe(1);
  });

  it("serves the buyer when the CRM is down, and files a repeat the same way", async () => {
    crmStatus = 500;
    const { proof } = await pay("reel-factory", "IN");
    const first = await (await check(proof)).json();
    expect(first.ok).toBe(true);
    expect(crm).toHaveLength(2);
    expect(await (await check(proof)).json()).toEqual(first);
  });

  it("on the live site is never marked as a test", async () => {
    expect((await check((await pay("reel-factory", "IN")).proof)).status).toBe(200);
    expect(crm).toHaveLength(1);
    expect(crm[0]).not.toHaveProperty("test");
  });
});

/** The pack for a buyer of single products (server/pay/upgrade.js). */
describe("the pack upgrade", () => {
  const PAY: Record<string, string> = Object.fromEntries(SINGLES.map((id, i) => [id, `pay_First0000${i}`]));
  const link = (id: string, payment: string, secret = SECRET) => new URLSearchParams({ o: id, p: payment, k: orderKey(id, payment, secret) }).toString();
  /** Paid orders of these products by one buyer. Gives the link of the first. */
  function own(ids: string[], currency: "USD" | "INR" = "USD") {
    for (const id of ids) orders[`order_of_${id}`] = { id: `order_of_${id}`, notes: { offer: `soa-${id}` } };
    for (const id of ids) payments[PAY[id]] = { id: PAY[id], order_id: `order_of_${id}`, amount: CATALOGUE[id].minor[currency], currency, status: "captured", refund_status: null, email: "buyer@example.com" };
    basis = { basis: ids.map((product) => ({ product, payment_id: PAY[product] })), packs: [] };
    return link(ids[0], PAY[ids[0]]);
  }
  const offer = async (from: string) => (await (await upgrade(get(`/api/pay/upgrade?${from}`))).json()).offer;
  const order = (from: string | undefined, more: Rec = {}) => makeOrder(post("/api/pay/order", { product: "pack-upgrade", from, ...more }));
  const no = async (from: string) => expect([await offer(from), (await order(from)).status]).toEqual([null, 409]);
  /** Orders, pays and verifies an upgrade; gives its own link. */
  async function buy(from: string, paymentId = "pay_Upgrade001") {
    const o = (await (await order(from)).json()) as Rec;
    payments[paymentId] = { id: paymentId, order_id: o.order_id, amount: o.amount, currency: o.currency, status: "captured", refund_status: null, email: "buyer@example.com" };
    orders[o.order_id].status = "paid";
    const res = await check({ product: "pack-upgrade", order_id: o.order_id, payment_id: paymentId, signature: sign(o.order_id, paymentId) });
    return { status: res.status, link: String(((await res.json()) as Rec).order).split("?")[1] };
  }

  it.each([
    [["comment-to-customer"], 6400, 580000],
    [["reel-factory"], 6000, 550000],
    [["zero-to-50"], 6000, 550000],
    [["ai-product"], 5400, 490000],
    [["reel-factory", "ai-product"], 3500, 320100],
    // $79 less $78 would be $1, and the ads kit alone costs more than the pack.
    [["reel-factory", "ai-product", "comment-to-customer", "zero-to-50"], 1500, 139900],
    [["ads-with-claude"], 1500, 139900],
    [["ai-product", "reel-factory", "comment-to-customer", "zero-to-50", "ads-with-claude"], 1500, 139900],
  ])("for a buyer of %j costs the pack less what they cost, and never under the floor", async (ids, usd, inr) => {
    for (const [currency, amount] of [["USD", usd], ["INR", inr]] as const) {
      const made = (await (await order(own(ids, currency), { currency: currency === "USD" ? "INR" : "USD", amount: 1 })).json()) as Rec;
      expect([made.amount, made.currency]).toEqual([amount, currency]);
      delete orders[made.order_id];
    }
  });

  it("one product and its upgrade add up to the price of the pack, in both currencies, but for the ads kit, which costs more than the pack", () => {
    expect(SINGLES).toHaveLength(5);
    for (const id of SINGLES.filter((s) => s !== "ads-with-claude")) for (const c of ["USD", "INR"] as const) expect(CATALOGUE[id].minor[c] + upgradeMinor([id], c), `${id} ${c}`).toBe(CATALOGUE["business-pack"].minor[c]);
  });

  it("is offered to the order link with a price and a count, and never says which other products were bought", async () => {
    const from = own(["reel-factory", "ai-product"], "INR");
    expect(await offer(from)).toEqual({ price: "Rs 3,201", pack: "Rs 7,199", singles: "Rs 3,998", least: false, count: 2, usd: 35, mailbox: false });
    expect(await offer(`${from}&m=from-the-email`)).toMatchObject({ mailbox: true });
    expect(basisAsked[1]).toMatchObject({ mail_key: "from-the-email" });
    expect(await offer(own(["reel-factory", "ai-product", "ads-with-claude"]))).toMatchObject({ price: "$15", least: true });
    expect(basisAsked[0]).toEqual({ kind: "soa_upgrade_basis", product_id: "reel-factory", payment_id: PAY["reel-factory"], order_key: orderKey("reel-factory", PAY["reel-factory"], SECRET) });
  });

  it("needs a good order link: none, a wrong key, or the link of another product ask nobody anything", async () => {
    own(["reel-factory"]);
    for (const from of ["", "o=reel-factory&p=" + PAY["reel-factory"], link("reel-factory", PAY["reel-factory"], "other"), link("reel-factory", PAY["reel-factory"]).replace("reel-factory", "ai-product")]) await no(from);
    expect((await order(undefined)).status).toBe(409);
    expect(basisAsked).toEqual([]);
    expect(Object.keys(orders)).toEqual(["order_of_reel-factory"]);
  });

  it("is not there for a refunded order, a pack, a call or an upgrade", async () => {
    const from = own(["reel-factory"]);
    payments[PAY["reel-factory"]].status = "refunded";
    await no(from);
    for (const id of ["business-pack", "live-call", "ads-call", "pack-upgrade"]) {
      payments.pay_Other0001 = { id: "pay_Other0001", order_id: "order_x", currency: "USD", status: "captured" };
      orders.order_x = { id: "order_x", notes: { upgrade_of: countedNote([{ product: "reel-factory", payment_id: PAY["ai-product"] }]) } };
      payments[PAY["ai-product"]] = { id: PAY["ai-product"], status: "captured" };
      await no(link(id, "pay_Other0001"));
    }
    expect(basisAsked).toEqual([]);
  });

  it("is not there for a buyer who holds a pack, and is again once that pack was refunded", async () => {
    const from = own(["reel-factory"]);
    basis!.packs = ["pay_ThePack01"];
    payments.pay_ThePack01 = { id: "pay_ThePack01", status: "captured" };
    await no(from);
    payments.pay_ThePack01.refund_status = "full";
    expect((await offer(from)).price).toBe("$60");
  });

  it("counts no refunded purchase, even when the CRM has not heard of the refund", async () => {
    const from = own(["reel-factory", "ads-with-claude"]);
    payments[PAY["ads-with-claude"]].refund_status = "full";
    expect(await offer(from)).toMatchObject({ price: "$60", count: 1 });
  });

  it("is not there when an earlier upgrade used this purchase, or the CRM does not know the order yet", async () => {
    const from = own(["reel-factory"]);
    basis = { basis: [{ product: "ai-product", payment_id: PAY["ai-product"] }], packs: [] };
    payments[PAY["ai-product"]] = { id: PAY["ai-product"], status: "captured" };
    await no(from);
    basis = null;
    await no(from);
  });

  it("no answer from the CRM or Razorpay makes no order, and the files stay open", async () => {
    const from = own(["reel-factory"]);
    basis = null;
    crmStatus = 500;
    expect([(await upgrade(get(`/api/pay/upgrade?${from}`))).status, (await order(from)).status]).toEqual([502, 502]);
    expect((await access(get(`/api/pay/access?${from}`))).status).toBe(200);
    own(["reel-factory"]);
    razorpayDown = 503;
    await no(from);
    expect(Object.keys(orders)).toEqual(["order_of_reel-factory"]);
  });

  it("is hidden and refused while the pack is not on sale, whatever else is", async () => {
    asShipped();
    set(CATALOGUE["reel-factory"], "sellable", true);
    const from = own(["reel-factory"]);
    set(CATALOGUE["business-pack"], "sellable", false);
    await no(from);
    expect([basisAsked, Object.keys(orders)]).toEqual([[], ["order_of_reel-factory"]]);
    set(CATALOGUE["business-pack"], "sellable", true);
    expect((await offer(from)).price).toBe("$60");
  });

  it("two open windows get the same order, and a paid one ends the offer before the CRM knows", async () => {
    const from = own(["reel-factory"]);
    const ids = [];
    for (let i = 0; i < 2; i++) ids.push(((await (await order(from)).json()) as Rec).order_id);
    expect(ids[0]).toBe(ids[1]);
    // Another answer about tracking, or another price, is another order.
    expect(((await (await order(from, { fbp: "fb.1.1.2" })).json()) as Rec).order_id).not.toBe(ids[0]);
    expect(((await (await order(own(["reel-factory", "zero-to-50"]))).json()) as Rec).amount).toBe(4100);
    own(["reel-factory"]);
    orders[ids[0]].status = "paid";
    await no(from);
  });

  it("paid: the pack's files open, and the CRM hears of its own product with its real value and what it counted", async () => {
    const { status, link: mine } = await buy(own(["reel-factory", "ai-product"]));
    expect(status).toBe(200);
    expect(crm).toHaveLength(1);
    expect(crm[0]).toMatchObject({
      kind: "soa_payment", product_id: "pack-upgrade", offer: "soa-pack-upgrade", amount_minor: 3500, currency: "USD", purchase_event_id: "purchase-pay_Upgrade001",
      upgrade_of: `reel-factory:${PAY["reel-factory"]},ai-product:${PAY["ai-product"]}`,
    });
    const page = await (await access(get(`/api/pay/access?${mine}`))).json();
    expect([page.state, page.product, page.files.length]).toEqual(["open", "pack-upgrade", 1]);
    expect((await download(get(`/api/pay/download?${mine}&f=pack`))).status).toBe(302);
    expect(signed).toEqual(CATALOGUE["business-pack"].files.map((f) => `/storage/v1/object/sign/paid-products/${f.path}`));
  });

  it("a payment is refused when its order was not at the price its purchases give", async () => {
    const from = own(["reel-factory"]);
    const o = (await (await order(from)).json()) as Rec;
    const proof = { product: "pack-upgrade", order_id: o.order_id, payment_id: "pay_Upgrade001", signature: sign(o.order_id, "pay_Upgrade001") };
    const good = { ...orders[o.order_id] };
    const wrong: Rec[] = [{ amount: 100 }, { notes: { ...good.notes, upgrade_of: undefined } }, { notes: { ...good.notes, upgrade_of: `reel-factory:${PAY["reel-factory"]},reel-factory:${PAY["reel-factory"]}` } }, { notes: { ...good.notes, offer: "soa-business-pack" } }, { currency: "EUR" }];
    for (const change of wrong) {
      orders[o.order_id] = { ...good, ...change };
      payments.pay_Upgrade001 = { id: "pay_Upgrade001", order_id: o.order_id, amount: 6000, currency: "USD", status: "captured", ...(change.amount ? { amount: change.amount } : {}), ...(change.currency ? { currency: change.currency } : {}) };
      expect((await check(proof)).status).toBe(400);
    }
    // The pack itself is not sold at the upgrade's price either.
    orders[o.order_id] = { ...good, notes: { offer: "soa-business-pack" } };
    expect((await check({ ...proof, product: "business-pack" })).status).toBe(400);
    expect(crm).toEqual([]);
  });

  describe("refunds", () => {
    const state = async (q: string, file: string) => [(await (await access(get(`/api/pay/access?${q}`))).json()).state, (await download(get(`/api/pay/download?${q}&f=${file}`))).status];

    it("of the upgrade closes only the pack, and the purchase it counted is not used again", async () => {
      const from = own(["reel-factory"]);
      const { link: mine } = await buy(from);
      payments.pay_Upgrade001.refund_status = "full";
      expect(await state(mine, "pack")).toEqual(["refunded", 403]);
      expect(await state(from, "guide")).toEqual(["open", 302]);
      await no(from);
    });

    it("of a product that lowered its price closes the pack too, any one of them; a part refund does not", async () => {
      const from = own(["reel-factory", "ads-with-claude"]);
      const { link: mine } = await buy(from);
      payments[PAY["ads-with-claude"]].refund_status = "partial";
      expect(await state(mine, "pack")).toEqual(["open", 302]);
      payments[PAY["ads-with-claude"]].refund_status = "full";
      expect(await state(mine, "pack")).toEqual(["linked", 403]);
      expect(await state(from, "guide")).toEqual(["open", 302]);
    });

    it("cannot be read while Razorpay is down: the buyer is let in, as with every order", async () => {
      const { link: mine } = await buy(own(["reel-factory"]));
      razorpayDown = 503;
      expect(await state(mine, "pack")).toEqual(["open", 302]);
    });
  });

  it("its order holds no more than Razorpay's 15 notes of 256 characters, with everything on it", async () => {
    const everything = Object.fromEntries(["event_id", "landing_path", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ad_id", "adset_id", "campaign_id", "fbclid", "fbp", "fbc"].map((k) => [k, "x".repeat(200)]));
    const o = (await (await order(own([...SINGLES]), everything)).json()) as Rec;
    const notes = Object.values(orders[o.order_id].notes as Record<string, string>);
    expect(notes.length).toBeLessThanOrEqual(15);
    expect(Math.max(...notes.map((n) => n.length))).toBeLessThanOrEqual(256);
    expect(orders[o.order_id].receipt.length).toBeLessThanOrEqual(40);
    // The longest payment id Razorpay makes today has 18 characters.
    expect(countedNote(SINGLES.map((product) => ({ product, payment_id: "pay_" + "A".repeat(14) }))).length).toBeLessThanOrEqual(256);
  });
});

/** One more product ticked before paying, in the same payment (addOns in the catalogue). */
describe("an add-on", () => {
  const ADS = "ads-with-claude";
  const SEO = "zero-to-50";
  const buy = async (country = "US", sent: Rec = {}) => {
    const { proof, order } = await pay(ADS, country, { status: "captured" }, { add_on: SEO, ...sent });
    const res = await check(proof);
    return { order, proof, status: res.status, q: String(((await res.json()) as Rec).order).split("?")[1] };
  };
  const page = async (q: string) => (await (await access(get(`/api/pay/access?${q}`))).json()) as Rec;
  const file = async (q: string, f: string) => (await download(get(`/api/pay/download?${q}&f=${f}`))).status;
  const give = (change: Rec) => void (payments.pay_ABC12345 = { ...payments.pay_ABC12345, ...change });

  it.each([["US", "USD", 11800, "zero-to-50:1900"], ["IN", "INR", 1069800, "zero-to-50:169900"]])("from %s is charged with the product in %s, named on the order and to the CRM, and delivered with it", async (country, currency, amount, note) => {
    const { order, status, q } = await buy(country, { amount: 1, total: 1, add_on_price: 1 });
    expect([order.amount, order.currency, order.name]).toEqual([amount, currency, "What Is Wrong With My Ads? and Zero to 50 Clicks a Day"]);
    expect(orders[order.order_id].notes).toEqual({ offer: "soa-ads-with-claude", add_on: note });
    expect(status).toBe(200);
    expect(crm).toHaveLength(1);
    expect(crm[0]).toMatchObject({ product_id: ADS, offer: "soa-ads-with-claude", add_on: note, amount_minor: amount, currency, purchase_event_id: "purchase-pay_ABC12345" });
    const shown = await page(q);
    expect(shown).toMatchObject({ product: ADS, items: [ADS, SEO], next: "ads-call" });
    expect(shown.files.map((f: Rec) => [f.id, f.of])).toEqual([["guide", "What Is Wrong With My Ads?"], ["zero-to-50.guide", "Zero to 50 Clicks a Day"]]);
    for (const f of shown.files) expect(await file(q, f.id)).toBe(302);
    expect(signed).toEqual([CATALOGUE[ADS], CATALOGUE[SEO]].map((p) => `/storage/v1/object/sign/paid-products/${p.files[0].path}`));
  });

  it("is never there unasked, and the order is then the product's alone", async () => {
    const { order, q } = await buy("US", { add_on: null });
    expect(order.amount).toBe(9900);
    expect(orders[order.order_id].notes).not.toHaveProperty("add_on");
    expect((await page(q)).items).toEqual([ADS]);
    expect(await file(q, "zero-to-50.guide")).toBe(404);
  });

  it("is refused when it is unknown, not listed beside the product, the product itself, sent twice or not on sale", async () => {
    const answer = async (product: string, add_on: unknown) => (await makeOrder(post("/api/pay/order", { product, add_on }))).status;
    for (const bad of ["nope", "constructor", "", "one-chat", "business-pack", ADS, [SEO], [SEO, SEO], { id: SEO }, 1]) expect(await answer(ADS, bad), JSON.stringify(bad)).toBe(400);
    expect(await answer("reel-factory", SEO)).toBe(400);
    expect(await answer("pack-upgrade", SEO)).toBe(400);
    set(CATALOGUE[SEO], "sellable", false);
    expect(await answer(ADS, SEO)).toBe(409);
    expect(orders).toEqual({});
  });

  it("a payment is refused when its order's amount and note do not fit", async () => {
    const { proof, order } = await pay(ADS, "US", {}, { add_on: SEO });
    const good = orders[order.order_id];
    const wrong: [number, unknown][] = [[9900, "zero-to-50:1900"], [11800, undefined], [10000, "zero-to-50:100"], [11800, "zero-to-50"], [19800, "ads-with-claude:9900"], [17800, "business-pack:7900"], [11800, "nope:1900"], [13700, "zero-to-50:1900,reel-factory:1900"]];
    for (const [amount, add_on] of wrong) {
      orders[order.order_id] = { ...good, amount, notes: { ...good.notes, add_on } };
      give({ amount });
      expect((await check(proof)).status, `${amount} ${add_on}`).toBe(400);
    }
    expect(crm).toEqual([]);
  });

  it("given back alone closes only its files; any other part refund closes nothing; the rest closes everything", async () => {
    const { q } = await buy();
    const state = async () => [await file(q, "guide"), await file(q, "zero-to-50.guide")];
    give({ refund_status: "partial", amount_refunded: 1000 });
    expect(await state()).toEqual([302, 302]);
    give({ refund_status: "partial", amount_refunded: 1900 });
    expect(await state()).toEqual([302, 403]);
    expect(await page(q)).toMatchObject({ state: "open", items: [ADS], closed: "Zero to 50 Clicks a Day", name: "What Is Wrong With My Ads?" });
    give({ refund_status: "full", status: "refunded", amount_refunded: 11800 });
    expect(await state()).toEqual([403, 403]);
    expect((await page(q)).state).toBe("refunded");
  });

  it("keeps its refund amount when the price changes later", async () => {
    const { q } = await buy();
    set(CATALOGUE[SEO], "minor", { USD: 2900, INR: 269900 });
    give({ refund_status: "partial", amount_refunded: 1900 });
    expect((await page(q)).closed).toBe("Zero to 50 Clicks a Day");
  });

  it("while Razorpay is down the first product opens, and the page says something may be missing", async () => {
    const { q } = await buy();
    razorpayDown = 503;
    expect(await page(q)).toMatchObject({ state: "open", items: [ADS], unread: true });
  });

  it("counts towards the pack with its product, and closes the pack when it is given back", async () => {
    const { q } = await buy();
    basis = { basis: [{ product: ADS, payment_id: "pay_ABC12345" }, { product: SEO, payment_id: "pay_ABC12345" }], packs: [] };
    const offer = async () => (await (await upgrade(get(`/api/pay/upgrade?${q}`))).json()).offer;
    expect(await offer()).toMatchObject({ price: "$15", count: 2 });
    const o = (await (await makeOrder(post("/api/pay/order", { product: "pack-upgrade", from: q }))).json()) as Rec;
    expect(orders[o.order_id].notes.upgrade_of).toBe("ads-with-claude:pay_ABC12345,zero-to-50:pay_ABC12345");
    payments.pay_Upgrade001 = { id: "pay_Upgrade001", order_id: o.order_id, amount: 1500, currency: "USD", status: "captured" };
    const mine = new URLSearchParams({ o: "pack-upgrade", p: "pay_Upgrade001", k: orderKey("pack-upgrade", "pay_Upgrade001", SECRET) }).toString();
    expect((await page(mine)).state).toBe("open");
    give({ refund_status: "partial", amount_refunded: 1900 });
    expect((await page(mine)).state).toBe("linked");
    expect(await offer()).toMatchObject({ price: "$15", count: 1 });
  });

  it("a call added to a download brings the booking with it", async () => {
    set(CATALOGUE[ADS], "addOns", [{ id: "live-call", line: "x" }]);
    const { proof } = await pay(ADS, "US", { status: "captured" }, { add_on: "live-call" });
    const q = (await (await check(proof)).json()).order.split("?")[1];
    expect(await page(q)).toMatchObject({ items: [ADS, "live-call"], next: null, booking: expect.stringContaining("payment_id=pay_ABC12345") });
  });

  it("the ads kit alone leads to the ads call, whether the pack is open or not, and the ads call to nothing more", async () => {
    for (const sellable of [true, false]) {
      set(CATALOGUE["business-pack"], "sellable", sellable);
      const { proof } = await pay(ADS, "US", { status: "captured" });
      expect((await page((await (await check(proof)).json()).order.split("?")[1])).next).toBe("ads-call");
    }
    const { proof } = await pay("ads-call", "US", { status: "captured" });
    expect(await page((await (await check(proof)).json()).order.split("?")[1])).toMatchObject({ next: null, files: [], items: ["ads-call"] });
  });

  it("the next offer is the pack, and the call while the pack is closed", async () => {
    const { proof } = await pay("reel-factory", "US", { status: "captured" });
    const q = (await (await check(proof)).json()).order.split("?")[1];
    expect((await page(q)).next).toBe("business-pack");
    set(CATALOGUE["business-pack"], "sellable", false);
    expect((await page(q)).next).toBe("live-call");
  });

  it("is offered with its price and the total, only while both are on sale", async () => {
    const shown = async (country: string) => ((await (await offers(get("/api/pay/offers", { "x-vercel-ip-country": country }))).json()).offers as Rec)[ADS].add_ons;
    expect(await shown("US")).toEqual([{ id: SEO, name: "Zero to 50 Clicks a Day", line: CATALOGUE[ADS].addOns![0].line, price: "$19", total: "$118" }]);
    expect((await shown("IN"))[0]).toMatchObject({ price: "Rs 1,699", total: "Rs 10,698" });
    set(CATALOGUE[SEO], "sellable", false);
    expect(await shown("US")).toBeUndefined();
    set(CATALOGUE[SEO], "sellable", true);
    set(CATALOGUE[ADS], "sellable", false);
    expect(await shown("US")).toBeUndefined();
  });

  it("the settings hold up: known products, nothing sold twice, and room on the order", async () => {
    for (const [id, p] of Object.entries(CATALOGUE as Record<string, { addOns?: { id: string; line: string }[]; next?: string }>)) {
      const ids = (p.addOns ?? []).map((a) => a.id);
      expect(new Set([id, ...ids]).size, id).toBe(ids.length + 1);
      for (const a of p.addOns ?? []) {
        expect(CATALOGUE, id).toHaveProperty(a.id);
        expect(a.id, id).not.toBe("business-pack");
        expect(a.line.length, id).toBeGreaterThan(20);
        if (id === "business-pack") expect(SINGLES, id).not.toContain(a.id);
      }
      if (p.next) expect(["business-pack", "live-call", "ads-call"], id).toContain(p.next);
      expect(p.next, id).not.toBe(id);
    }
    const everything = Object.fromEntries(["event_id", "landing_path", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ad_id", "adset_id", "campaign_id", "fbclid", "fbp", "fbc"].map((k) => [k, "x".repeat(200)]));
    const { order } = await buy("IN", everything);
    expect(Object.keys(orders[order.order_id].notes)).toHaveLength(15);
  });
});

describe("the New Year discount", () => {
  const ADS = "ads-with-claude";
  const LAST = "2027-01-09T23:59:59+05:30";
  const at = (iso: string) => vi.setSystemTime(new Date(iso));
  beforeEach(() => void vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-31T00:00:00+05:30") }));
  afterEach(() => void vi.useRealTimers());
  const everything = Object.fromEntries(["event_id", "landing_path", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ad_id", "adset_id", "campaign_id", "fbclid", "fbp", "fbc"].map((k) => [k, "x".repeat(200)]));

  it.each([
    ["alone", {}, 719900, ["guide"]],
    ["with the add-on at its own price", { add_on: "zero-to-50" }, 889800, ["guide", "zero-to-50.guide"]],
  ] as [string, Rec, number, string[]][])("%s is paid, told to the CRM at what was paid, opens its files and closes on a refund, with every ad id kept", async (_, sent, amount, ids) => {
    const { order, proof } = await pay(ADS, "IN", { status: "captured" }, { ...everything, ...sent, discount: true });
    expect([order.amount, order.currency, order.discounted]).toEqual([amount, "INR", true]);
    const made = orders[order.order_id];
    expect(made.receipt).toMatch(/^soa-newyear-.*ads-with-claude$/);
    expect(made.receipt.length).toBeLessThanOrEqual(40);
    expect(Object.keys(made.notes)).toHaveLength(sent.add_on ? 15 : 14);
    expect(made.notes).toMatchObject(everything);
    // Paid after the end: the order was made before it.
    at("2027-01-10T00:20:00+05:30");
    const res = await check(proof);
    expect(res.status).toBe(200);
    expect(crm).toHaveLength(1);
    expect(crm[0]).toMatchObject({ product_id: ADS, amount_minor: amount, currency: "INR", ad_id: everything.ad_id });
    const q = String(((await res.json()) as Rec).order).split("?")[1];
    const page = async () => (await (await access(get(`/api/pay/access?${q}`))).json()) as Rec;
    expect((await page()).files.map((f: Rec) => f.id)).toEqual(ids);
    for (const f of ids) expect((await download(get(`/api/pay/download?${q}&f=${f}`))).status).toBe(302);
    if (sent.add_on) {
      payments.pay_ABC12345 = { ...payments.pay_ABC12345, amount_refunded: 169900, refund_status: "partial" };
      expect((await page()).files.map((f: Rec) => f.id)).toEqual(["guide"]);
    }
    payments.pay_ABC12345 = { ...payments.pay_ABC12345, amount_refunded: amount, refund_status: "full", status: "refunded" };
    expect((await page()).state).toBe("refunded");
  });

  it("is shown in India only, on the kit only, with the total beside the add-on", async () => {
    const shown = async (country: string) => (await (await offers(get("/api/pay/offers?currency=INR", { "x-vercel-ip-country": country }))).json()).offers as Rec;
    const india = await shown("IN");
    expect(india[ADS]).toMatchObject({ price: "Rs 8,999", discount: { id: "new-year", name: "New Year discount", off: "20% off", until: "9 January", price: "Rs 7,199" } });
    expect(india[ADS].add_ons[0]).toMatchObject({ price: "Rs 1,699", total: "Rs 10,698", discounted: "Rs 8,898" });
    expect(Object.keys(india).filter((id) => india[id].discount)).toEqual([ADS]);
    expect(JSON.stringify([await shown("US"), await shown("")])).not.toMatch(/discount/);
    set(CATALOGUE[ADS], "sellable", false);
    expect((await shown("IN"))[ADS]).not.toHaveProperty("discount");
  });

  it("asked for abroad, on another product or as anything but a yes, the full price is charged and nothing is refused", async () => {
    for (const [product, country, sent, amount] of [
      [ADS, "US", { currency: "INR", country: "IN" }, 9900],
      [ADS, "", {}, 9900],
      [ADS, "US", { add_on: "zero-to-50" }, 11800],
      ["ads-call", "IN", {}, 899900],
      ["business-pack", "IN", {}, 719900],
      [ADS, "IN", { discount: "new-year" }, 899900],
      [ADS, "IN", { discount: undefined, minor: 719900, amount: 719900 }, 899900],
    ] as [string, string, Rec, number][]) {
      const { order, proof } = await pay(product, country, {}, { discount: true, ...sent });
      expect([order.amount, order.discounted], `${product} ${country}`).toEqual([amount, undefined]);
      expect(orders[order.order_id].receipt).not.toMatch(/newyear/);
      expect((await check(proof)).status).toBe(200);
    }
  });

  it("the server ends it with 9 January 2027 in India: not shown, and the full price for whoever still asks", async () => {
    const state = async () => {
      const { offers: now } = (await (await offers(get("/api/pay/offers", { "x-vercel-ip-country": "IN" }))).json()) as Rec;
      return [Boolean(now[ADS].discount), (await pay(ADS, "IN", {}, { discount: true })).order.amount];
    };
    at(LAST);
    expect(await state()).toEqual([true, 719900]);
    at("2027-01-10T00:00:00+05:30");
    expect(await state()).toEqual([false, 899900]);
  });

  it("its price passes only on an order this server made with it", async () => {
    const { order, proof } = await pay(ADS, "IN", {}, { discount: true });
    const good = { ...orders[order.order_id] };
    for (const change of [{ receipt: "soa-abc-ads-with-claude" }, { currency: "USD" }, { amount: 719800 }]) {
      orders[order.order_id] = { ...good, ...change };
      payments.pay_ABC12345 = { ...payments.pay_ABC12345, amount: 719900, currency: "INR", ...change };
      expect((await check(proof)).status).toBe(400);
    }
    expect(crm).toEqual([]);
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
      // The ads call comes with no file.
      const file = `/api/pay/download?${query}&f=${CATALOGUE[product].files[0]?.id}`;
      const has = CATALOGUE[product].files.length > 0;
      expect((await download(there(file))).status).toBe(has ? 302 : 404);
      expect(signed).toEqual(has ? ["/storage/v1/object/sign/paid-products/test/test-file.txt"] : []);
      expect(uploads).toEqual(has ? [expect.stringContaining("test shop's file")] : []);
      expect((await (await testRefund(there(`/api/pay/test-refund?${query}`, {}))).json()).status).toBe("processed");
      expect((await download(there(file))).status).toBe(403);
      // The live site does not know this order, and a real order's link opens nothing here.
      expect((await access(get(`/api/pay/access?${query}`))).status).toBe(403);
    },
  );

  it("sells the pack upgrade for pretend money while the pack is on sale nowhere, and says so to the CRM", async () => {
    const first = "pay_TESTFIRST1";
    orders.order_first = { id: "order_first", notes: { offer: "soa-reel-factory" } };
    payments[first] = { id: first, order_id: "order_first", amount: 169900, currency: "INR", status: "captured", refund_status: null };
    basis = { basis: [{ product: "reel-factory", payment_id: first }], packs: [] };
    const from = new URLSearchParams({ o: "reel-factory", p: first, k: orderKey("reel-factory", first, "pretend") }).toString();
    expect((await (await upgrade(there(`/api/pay/upgrade?${from}`))).json()).offer).toMatchObject({ price: "Rs 5,500", count: 1 });
    expect(basisAsked[0]).toMatchObject({ test: true });
    const order = await (await makeOrder(there("/api/pay/order", { product: "pack-upgrade", from }))).json();
    expect([order.amount, order.currency, order.key_id]).toEqual([550000, "INR", "rzp_test_x"]);
    payments.pay_TESTUPGR1 = { id: "pay_TESTUPGR1", order_id: order.order_id, amount: 550000, currency: "INR", status: "captured", refund_status: null };
    const proof = { product: "pack-upgrade", order_id: order.order_id, payment_id: "pay_TESTUPGR1", signature: sign(order.order_id, "pay_TESTUPGR1", "pretend") };
    const { order: link } = await (await verify(there("/api/pay/verify", proof))).json();
    expect(crm[0]).toMatchObject({ test: true, product_id: "pack-upgrade", amount_minor: 550000, upgrade_of: `reel-factory:${first}` });
    const query = link.split("?")[1];
    expect((await download(there(`/api/pay/download?${query}&f=pack`))).status).toBe(302);
    expect(signed).toEqual(["/storage/v1/object/sign/paid-products/test/test-file.txt"]);
    // The same pretend link means nothing on the live site.
    expect((await (await upgrade(get(`/api/pay/upgrade?${from}`))).json()).offer).toBeNull();
  });

  it("sells an add-on while nothing is on sale, and gives back only it or everything", async () => {
    for (const p of Object.values(CATALOGUE)) set(p, "sellable", false);
    const res = await makeOrder(there("/api/pay/order", { product: "ads-with-claude", add_on: "zero-to-50", currency: "INR" }));
    const order = (await res.json()) as Rec;
    expect(order.amount).toBe(1069800);
    // The live site refuses the same order.
    expect((await makeOrder(post("/api/pay/order", { product: "ads-with-claude", add_on: "zero-to-50" }))).status).toBe(409);
    payments.pay_TEST12345 = { id: "pay_TEST12345", order_id: order.order_id, amount: 1069800, currency: "INR", status: "captured", refund_status: null };
    const q = new URLSearchParams({ o: "ads-with-claude", p: "pay_TEST12345", k: orderKey("ads-with-claude", "pay_TEST12345", "pretend") }).toString();
    const back = async (part = "") => (await testRefund(there(`/api/pay/test-refund?${q}${part}`, {}))).status;
    const items = async () => ((await (await access(there(`/api/pay/access?${q}`))).json()) as Rec).items;
    expect(await items()).toEqual(["ads-with-claude", "zero-to-50"]);
    expect([await back("&part=add-on"), await items()]).toEqual([200, ["ads-with-claude"]]);
    expect(await back("&part=add-on")).toBe(409);
    expect([await back(), payments.pay_TEST12345.status]).toEqual([200, "refunded"]);
  });

  it("is the only place pretend money works, and never takes real money", async () => {
    const opened = async (request: Request) => (await (await offers(request)).json()) as Rec;
    expect((await opened(there("/api/pay/offers"))).test).toBe(true);
    expect(await opened(get("/api/pay/offers"))).not.toHaveProperty("test");
    // Close one live product explicitly: other finished products may be on sale.
    set(CATALOGUE["reel-factory"], "sellable", false);
    expect((await makeOrder(post("/api/pay/order", { product: "reel-factory" }))).status).toBe(409);
    expect((await testRefund(get("/api/pay/test-refund"))).status).toBe(404);
    set(CATALOGUE["reel-factory"], "sellable", true);
    vi.stubEnv("RAZORPAY_KEY_ID", "rzp_test_x");
    expect((await makeOrder(post("/api/pay/order", { product: "reel-factory" }))).status).toBe(503);
    // Any other address: live keys are never used, not even when they are all there is.
    vi.stubEnv("RAZORPAY_KEY_ID", "rzp_live_x");
    for (const id of ["", "rzp_live_x"]) {
      vi.stubEnv("RAZORPAY_TEST_KEY_ID", id);
      expect((await makeOrder(there("/api/pay/order", { product: "reel-factory" }))).status).toBe(503);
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
    expect(await refused((await pay("reel-factory", "US", change)).proof)).toMatch(/does not match/);
  });

  it("when the order itself was made at the wrong price or currency", async () => {
    const { proof, order } = await pay("reel-factory", "US");
    for (const change of [{ amount: 100 }, { currency: "INR" }]) {
      orders[order.order_id] = { ...orders[order.order_id], amount: 1900, currency: "USD", ...change };
      payments.pay_ABC12345 = { ...payments.pay_ABC12345, amount: 1900, currency: "USD", ...change };
      expect(await refused(proof)).toMatch(/does not match/);
    }
  });

  it("with a wrong signature, before Razorpay is asked", async () => {
    const { proof } = await pay("reel-factory", "US");
    razorpayDown = 500;
    for (const signature of [sign(proof.order_id, proof.payment_id, "other"), sign("order_9", proof.payment_id), "x"])
      expect(await refused({ ...proof, signature })).toMatch(/could not be verified/);
  });

  it("for another product, even at the same price, and for another site's order", async () => {
    const { proof, order } = await pay("reel-factory", "US");
    expect(await refused({ ...proof, product: "zero-to-50" })).toMatch(/does not match/);
    expect(await refused({ ...proof, product: "constructor" })).toMatch(/does not match/);
    orders[order.order_id].notes = { offer: "copy-my-ai-setup" };
    expect(await refused(proof)).toMatch(/does not match/);
    orders[order.order_id].notes = [];
    expect(await refused(proof)).toMatch(/does not match/);
  });

  it("from another website, or as something that is not an order", async () => {
    expect((await makeOrder(post("/api/pay/order", { product: "reel-factory" }, { origin: "https://evil.example" }))).status).toBe(403);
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
  const link = async (id = "reel-factory") => new URLSearchParams((await (await check((await pay(id, "US")).proof)).json()).order.split("?")[1]);
  const both = async (q: URLSearchParams) => [(await access(get(`/api/pay/access?${q}`))).status, (await download(get(`/api/pay/download?${q}&f=guide`))).status];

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
    for (const [key, value] of [["o", "zero-to-50"], ["o", "nope"], ["p", "pay_OTHER123"], ["k", "0".repeat(64)], ["k", ""]]) {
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
  it("opens the ads kit with the five finished products and leaves the pack closed", async () => {
    asShipped();
    const open = ["ai-product", "reel-factory", "comment-to-customer", "zero-to-50", "ads-with-claude", "live-call", "ads-call"];
    expect(Object.entries(CATALOGUE).filter(([, p]) => onSale(p)).map(([id]) => id).sort()).toEqual(open.sort());
    const response = await offers(new Request(`${SITE}/api/pay/offers`));
    const body = await response.json();
    for (const id of open) expect(body.offers[id].open, id).toBe(true);
    expect(body.offers["business-pack"].open).toBe(false);
    expect((await makeOrder(post("/api/pay/order", { product: "business-pack" }))).status).toBe(409);
  });
  it("shows the currency that will be charged, and follows the country on the live site", async () => {
    const shown = async (country: string, q = "") => (await offers(get(`/api/pay/offers${q}`, { "x-vercel-ip-country": country }))).json();
    expect((await shown("IN")).offers["reel-factory"].price).toBe("Rs 1,699");
    expect((await shown("US")).offers["live-call"].price).toBe("$99");
    expect((await shown("US", "?currency=INR")).currency).toBe("USD");
    expect([currencyFor(null, null, false), currencyFor("in", null, false)]).toEqual(["USD", "INR"]);
  });

  it("offers nothing while a key is missing, and never a call without its booking", async () => {
    expect(CALLS).toEqual(["live-call", "ads-call"]);
    for (const id of CALLS) set(CATALOGUE[id], "booking", null);
    const open = async () => Object.entries((await (await offers(get("/api/pay/offers"))).json()).offers as Rec).filter(([, o]) => o.open).map(([id]) => id);
    expect(await open()).toEqual(["ai-product", "reel-factory", "comment-to-customer", "zero-to-50", "ads-with-claude", "business-pack"]);
    for (const id of CALLS) expect((await makeOrder(post("/api/pay/order", { product: id }))).status).toBe(409);
    for (const name of ["RAZORPAY_KEY_SECRET", "SUPABASE_SERVICE_ROLE_KEY", "SITE_INTAKE_KEY"]) {
      vi.stubEnv(name, "");
      expect(await open()).toEqual([]);
      expect((await makeOrder(post("/api/pay/order", { product: "reel-factory" }))).status).toBe(503);
      vi.stubEnv(name, "x");
    }
  });

  /** Free since 28 December 2026: nobody can order it, and it lowers no upgrade. */
  it("does not know One Chat, on the live site or for an upgrade", async () => {
    expect(CATALOGUE).not.toHaveProperty("one-chat");
    expect(SINGLES).not.toContain("one-chat");
    const res = await makeOrder(post("/api/pay/order", { product: "one-chat" }));
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(orders).toEqual({});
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
    for (const p of PRODUCTS_FOR_SALE.filter((x) => !CALLS.includes(x.id))) expect(refundLine(p.id)).toBe("Full refund if you ask within 24 hours of paying. Your access ends when you are refunded.");
    for (const id of ["live-call", "ads-call"] as const) expect(refundLine(id)).toMatch(/cancel at least 24 hours before the call. No refund if you don't turn up.$/);
    expect(refundLine("ads-call")).toMatch(/^Full refund if you don't have one thing to change next, or a date to look again, by the end of the call or the free follow-up call,/);
    // One sentence says what comes off SIGHT for both calls.
    expect(CATALOGUE["ads-call"].minor).toEqual(CATALOGUE["live-call"].minor);
  });

  /** The files as reviewed on 27 December 2026 (docs/checkout.md, "The reviewed files"). The ads kit is the one of 29 December; the pack is still to be rebuilt. */
  it("delivers each reviewed file under its own name, the Reel Factory guide too", () => {
    const names = Object.fromEntries(Object.entries(CATALOGUE as Record<string, { files: { name: string; path: string }[] }>).map(([id, p]) => [id, p.files.map((f) => f.name)]));
    expect(names).toMatchObject({
      "ai-product": ["Build-an-AI-Product-pack.zip"],
      "reel-factory": ["Reel-Factory.pdf", "reel-factory.zip"],
      "comment-to-customer": ["Comment-to-Customer-pack.zip"],
      "zero-to-50": ["Zero-to-50-Clicks-a-Day-pack.zip"],
      "ads-with-claude": ["What-Is-Wrong-With-My-Ads-kit.zip"],
      "live-call": ["one-chat.zip"],
    });
    for (const id of Object.keys(names)) for (const f of CATALOGUE[id].files) expect(f.path.split("/").pop(), id).toBe(f.name);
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
    const notes = orderNotes("reel-factory", { utm_campaign: "c".repeat(300), fbclid: "f".repeat(257), fbp: " fb.1 ", offer: "x", amount: 1, ad_id: 5 });
    expect(notes).toEqual({ offer: "soa-reel-factory", utm_campaign: "c".repeat(200), fbp: "fb.1" });
  });
});

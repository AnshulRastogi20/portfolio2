import { afterEach, beforeEach, expect, it, vi } from "vitest";

/** GET /api/pay/health, through the Worker as on the live site, against a stand-in for Razorpay. */
const LIVE = "https://www.sightofanshul.com";
const TEST = "https://soa.upnrunning0.workers.dev";
const NOW = new Date("2026-12-26T00:00:00.000Z");
let calls: { url: string; init: RequestInit }[];
let answer: () => Promise<Response>;
let ask: (site?: string) => Promise<Response>;

beforeEach(async () => {
  calls = [];
  answer = async () => Response.json({ items: [{ id: "order_PRIVATE", amount: 1 }] });
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  vi.stubEnv("RAZORPAY_KEY_ID", "rzp_live_ID");
  vi.stubEnv("RAZORPAY_KEY_SECRET", "live-secret");
  vi.stubEnv("RAZORPAY_TEST_KEY_ID", "rzp_test_ID");
  vi.stubEnv("RAZORPAY_TEST_KEY_SECRET", "test-secret");
  vi.stubGlobal("AbortSignal", { timeout: () => undefined });
  vi.stubGlobal("fetch", (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return answer();
  });
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  // A fresh copy each time: the kept answer lives in the module.
  vi.resetModules();
  const { default: worker } = await import("../../cloudflare/worker.js");
  ask = (site = LIVE) => worker.fetch(new Request(`${site}/api/pay/health`));
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it.each([
  [LIVE, "live", "rzp_live_ID:live-secret"],
  [TEST, "test", "rzp_test_ID:test-secret"],
])("on %s only reads, with the %s keys, and passes nothing else on", async (site, mode, pair) => {
  const res = await ask(site);
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ mode, accepted: true, status: 200, checked_at: NOW.toISOString() });
  expect(calls).toHaveLength(1);
  expect(calls[0].url).toBe("https://api.razorpay.com/v1/orders?count=1");
  expect(calls[0].init.method).toBe("GET");
  expect(calls[0].init.body).toBeUndefined();
  expect((calls[0].init.headers as Record<string, string>).authorization).toBe(`Basic ${btoa(pair)}`);
});

it.each([401, 429, 500])("says no with Razorpay's status %i, after one try", async (status) => {
  answer = async () => Response.json({ error: { description: "PRIVATE" } }, { status });
  expect(await (await ask()).json()).toEqual({ mode: "live", accepted: false, status, checked_at: NOW.toISOString() });
  expect(calls).toHaveLength(1);
});

it("says no without a status when Razorpay does not answer, or the keys are missing or of the wrong kind", async () => {
  const no = { mode: "live", accepted: false, status: null };
  answer = () => Promise.reject(new Error("timeout"));
  expect(await (await ask()).json()).toMatchObject(no);
  vi.setSystemTime(NOW.getTime() + 60_000);
  vi.stubEnv("RAZORPAY_KEY_ID", "rzp_test_ID");
  expect(await (await ask()).json()).toMatchObject(no);
  expect(calls).toHaveLength(1);
});

it("asks Razorpay once a minute at most, also when visitors arrive together", async () => {
  const [first, second] = await Promise.all([ask(), ask()]);
  expect([first.status, second.status]).toEqual([200, 503]);
  const kept = await first.json();
  vi.setSystemTime(NOW.getTime() + 59_999);
  expect(await (await ask()).json()).toEqual(kept);
  expect(calls).toHaveLength(1);
  vi.setSystemTime(NOW.getTime() + 60_000);
  expect((await (await ask()).json()).checked_at).not.toBe(kept.checked_at);
  expect(calls).toHaveLength(2);
});

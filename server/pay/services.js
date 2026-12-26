import { onLiveSite } from "./http.js";

/** The three services a sale touches: Razorpay, the CRM and the private file store. Secrets stay here; no error or log carries one. */

const env = (name) => process.env[name]?.trim() || null;

/**
 * Up N Running's Razorpay keys for this address: the live pair on the live site, the test pair (pretend payments) everywhere else. A pair
 * of the wrong kind counts as missing, so a test card never opens a real product and no other address ever takes real money.
 */
export function razorpayKeys(request) {
  const test = !onLiveSite(request);
  const id = env(test ? "RAZORPAY_TEST_KEY_ID" : "RAZORPAY_KEY_ID");
  const secret = env(test ? "RAZORPAY_TEST_KEY_SECRET" : "RAZORPAY_KEY_SECRET");
  return secret && id?.startsWith(test ? "rzp_test_" : "rzp_live_") ? { id, secret, test } : null;
}

/** Everything a sale needs is in place. Without the file store or the CRM a paid buyer could not be served, so nothing is offered. */
export const ready = (request) => Boolean(razorpayKeys(request) && env("SUPABASE_SERVICE_ROLE_KEY") && env("SITE_INTAKE_KEY"));

/** Waits before asking again when Razorpay says "too many requests": several buyers in the same second. */
const WAITS = [400, 900, 1600];

export async function razorpay(keys, method, path, body, tries = 0) {
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: {
      authorization: `Basic ${Buffer.from(`${keys.id}:${keys.secret}`).toString("base64")}`,
      ...(body ? { "content-type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10000),
  });
  if (res.status === 429 && tries < WAITS.length) {
    // Refused before anything was made, so asking again can never charge or refund twice. The random part keeps waiting buyers apart.
    await new Promise((go) => setTimeout(go, WAITS[tries] * (0.5 + Math.random())));
    return razorpay(keys, method, path, body, tries + 1);
  }
  if (!res.ok) throw Object.assign(new Error(`razorpay ${method} ${path.split("/")[1]} answered ${res.status}`), { status: res.status });
  return res.json();
}

const INTAKE = "https://fzwdwinsgnodoqfejhav.supabase.co/functions/v1/growth-intake";

/**
 * Stops a buyer's follow-up emails. The token from their email is all the proof the CRM asks for, so no key is needed.
 * @param {string} token @returns {Promise<"stopped" | "unknown" | "unavailable">}
 */
export async function stopEmails(token) {
  try {
    const res = await fetch(env("GROWTH_INTAKE_URL") ?? INTAKE, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "upsell_unsubscribe", token }),
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) return "stopped";
    return res.status === 400 || res.status === 404 ? "unknown" : "unavailable";
  } catch {
    return "unavailable";
  }
}

/** Files a verified payment with the CRM. Two tries; a 4xx would be refused again, so it is not repeated. */
export async function tellCrm(payload) {
  const key = env("SITE_INTAKE_KEY");
  if (!key) return "no site key";
  let outcome = "the CRM did not answer";
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(env("GROWTH_INTAKE_URL") ?? INTAKE, {
        method: "POST",
        headers: { "content-type": "application/json", "x-site-key": key },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) return "recorded";
      outcome = `the CRM answered ${res.status}`;
      if (res.status < 500) return outcome;
    } catch {
      outcome = "the CRM did not answer";
    }
  }
  return outcome;
}

/**
 * What the holder of this order link may count towards the pack: their unrefunded single products that no upgrade has used, the oldest first,
 * and the packs they hold. The CRM looks under the payment's email address only with `mailKey`, the `m` of the link in the buyer's email
 * (`mailbox` true): nobody checks an address typed at payment. Without it only this order counts. Null while the CRM has not filed it yet.
 * @returns {Promise<{ basis: { product: string, payment_id: string }[], packs: string[], mailbox: boolean } | null>}
 */
export async function countable(product, paymentId, orderKey, mailKey, test) {
  const res = await fetch(env("GROWTH_INTAKE_URL") ?? INTAKE, {
    method: "POST",
    headers: { "content-type": "application/json", "x-site-key": env("SITE_INTAKE_KEY") ?? "" },
    body: JSON.stringify({ kind: "soa_upgrade_basis", product_id: product, payment_id: paymentId, order_key: orderKey, ...(mailKey ? { mail_key: mailKey } : {}), ...(test ? { test } : {}) }),
    signal: AbortSignal.timeout(8000),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`the CRM answered ${res.status} to a pack upgrade`);
  const { basis, packs, mailbox } = await res.json();
  if (!Array.isArray(basis) || !Array.isArray(packs)) throw new Error("the CRM sent no list for a pack upgrade");
  return { basis, packs, mailbox: mailbox === true };
}

const STORE = "https://ddpubhkgcbcwncyeebzc.supabase.co/storage/v1";
const LINK_SECONDS = 300;

/** What a test payment downloads: a harmless file in the same private bucket, because anyone can type Razorpay's test card. */
const TEST_FILE = "test/test-file.txt";

/** A link to one paid file that works for five minutes. */
export async function signedFile(paid, test) {
  const file = test ? { path: TEST_FILE, name: `TEST-${paid.name}.txt` } : paid;
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  if (!key) throw new Error("the file store has no key");
  const auth = { apikey: key, authorization: `Bearer ${key}` };
  if (test) {
    // Put there by the test itself, so the bucket never has to be filled by hand and the test shows the key can write and read.
    const put = await fetch(`${STORE}/object/paid-products/${TEST_FILE}`, {
      method: "POST",
      headers: { ...auth, "content-type": "text/plain", "x-upsert": "true" },
      body: "This is the test shop's file. A real order downloads the real one.\n",
      signal: AbortSignal.timeout(10000),
    });
    if (!put.ok) throw new Error(`the file store answered ${put.status} to the test file`);
  }
  const res = await fetch(`${STORE}/object/sign/paid-products/${file.path}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...auth },
    body: JSON.stringify({ expiresIn: LINK_SECONDS }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`the file store answered ${res.status} for ${file.path}`);
  const { signedURL } = await res.json();
  if (typeof signedURL !== "string") throw new Error(`the file store sent no link for ${file.path}`);
  return `${STORE}${signedURL}&download=${encodeURIComponent(file.name)}`;
}

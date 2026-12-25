/** The three services a sale touches: Razorpay, the CRM and the private file store. Secrets stay here; no error or log carries one. */

const env = (name) => process.env[name]?.trim() || null;

/** Up N Running's Razorpay account. */
export function razorpayKeys() {
  const id = env("RAZORPAY_KEY_ID");
  const secret = env("RAZORPAY_KEY_SECRET");
  return id && secret ? { id, secret } : null;
}

/** Razorpay test keys: payments are pretend. Anything else, no key included, counts as live. */
export const testing = () => Boolean(razorpayKeys()?.id.startsWith("rzp_test_"));

/** Everything a sale needs is in place. Without the file store or the CRM a paid buyer could not be served, so nothing is offered. */
export const ready = () => Boolean(razorpayKeys() && env("SUPABASE_SERVICE_ROLE_KEY") && env("SITE_INTAKE_KEY"));

export async function razorpay(keys, method, path, body) {
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: {
      authorization: `Basic ${Buffer.from(`${keys.id}:${keys.secret}`).toString("base64")}`,
      ...(body ? { "content-type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10000),
  });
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

const STORE = "https://ddpubhkgcbcwncyeebzc.supabase.co/storage/v1";
const LINK_SECONDS = 300;

/** A link to one paid file that works for five minutes. */
export async function signedFile(file) {
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  if (!key) throw new Error("the file store has no key");
  const res = await fetch(`${STORE}/object/sign/paid-products/${file.path}`, {
    method: "POST",
    headers: { "content-type": "application/json", apikey: key, authorization: `Bearer ${key}` },
    body: JSON.stringify({ expiresIn: LINK_SECONDS }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`the file store answered ${res.status} for ${file.path}`);
  const { signedURL } = await res.json();
  if (typeof signedURL !== "string") throw new Error(`the file store sent no link for ${file.path}`);
  return `${STORE}${signedURL}&download=${encodeURIComponent(file.name)}`;
}

import { json } from "../server/pay/http.js";
import { stopEmails } from "../server/pay/services.js";

const STATUS = { stopped: 200, unknown: 404, unavailable: 503 };

/**
 * Takes a buyer off the follow-up emails. Two callers: the button on /unsubscribe, and the unsubscribe button of a mail app, which posts here
 * from its own servers with no origin (RFC 8058). Only a POST counts, because mail scanners open every link in an email.
 */
export async function POST(request) {
  const state = await stopEmails(new URL(request.url).searchParams.get("u") ?? "");
  return json({ state }, STATUS[state]);
}

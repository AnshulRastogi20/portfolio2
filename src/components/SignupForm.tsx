import { useId, useState } from "react";
import { z } from "zod";
import { trackForm } from "@/tracking";

/**
 * The email box outside /workbook.
 *
 * "newsletter" and "footer" post to the `workbook-signup` function, which records the consent and the exact words that were on screen.
 * Anything else, written "product:one-chat", goes to `waitlist_entries`: one message when that thing opens, never a marketing list.
 */
interface Props {
  context?: string;
  ctaLabel?: string;
  label?: string;
}

const emailSchema = z.string().trim().email().max(255);

/** Shown under the box and stored with the consent. Change both together: this is the only copy. */
export const NEWSLETTER_CONSENT_WORDING =
  "Email me, once a week at most, about what Anshul is building and what he finds. Unsubscribe any time.";

export const SignupForm = ({ context = "newsletter", ctaLabel, label = "Your email" }: Props) => {
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const isList = context === "newsletter" || context === "footer";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) return setError("That does not look like an email address. Check it and try again.");
    setError(null);
    setState("sending");
    try {
      const { supabase } = await import("@/integrations/supabase/client");
      if (isList) {
        const { data, error: failed } = await supabase.functions.invoke("workbook-signup", {
          body: {
            email: parsed.data,
            marketingConsent: true,
            consentWording: NEWSLETTER_CONSENT_WORDING,
            consentVersion: "v2",
            source: context,
            referrer: document.referrer || null,
          },
        });
        if (failed) throw failed;
        if (data?.error) throw new Error(data.error);
      } else {
        const [kind, slug] = context.includes(":") ? context.split(":") : ["general", context];
        const { error: failed } = await supabase
          .from("waitlist_entries")
          .insert({ email: parsed.data, kind: ["course", "product", "general"].includes(kind) ? kind : "general", slug });
        // 23505: already on it, which is what they asked for.
        if (failed && failed.code !== "23505") throw failed;
      }
      trackForm(`signup ${context}`);
      setState("done");
    } catch {
      setState("idle");
      setError("That did not go through. Try again in a minute.");
    }
  };

  if (state === "done") {
    return (
      <p role="status" className="rounded-xl bg-[hsl(var(--foreground)/0.08)] px-5 py-4 font-medium">
        {isList ? "You're on the list." : "Done. I'll email you once, when it opens."}
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="w-full">
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <input
          id={id}
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={`${id}-note`}
          className="min-h-[56px] w-full min-w-0 rounded-xl border border-input bg-background px-4 text-base text-foreground caret-current placeholder:text-muted-foreground"
        />
        <button type="submit" disabled={state === "sending"} className="btn btn-main shrink-0 disabled:opacity-60">
          {state === "sending" ? "Sending" : ctaLabel || "Join"}
        </button>
      </div>
      <p id={`${id}-note`} role={error ? "alert" : undefined} className={`mt-2.5 text-sm ${error ? "text-destructive" : "text-muted-foreground"}`}>
        {error ?? (isList ? NEWSLETTER_CONSENT_WORDING : "One email, when it opens. Nothing else.")}
      </p>
    </form>
  );
};

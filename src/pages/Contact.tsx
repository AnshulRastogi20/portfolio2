import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { PageTop } from "@/components/PageParts";
import { PageLink, SellerDetails, SellerEmail } from "@/components/PolicyPage";
import { SIGHT_URL } from "@/lib/catalog";
import { SITE } from "@/lib/data";
import { SELLER } from "@/lib/seller";
import { usePage } from "@/lib/usePage";
import { trackForm } from "@/tracking";

const TOPICS = ["General", "Order or refund", "Project / Hire", "Coaching / Services", "Speaking", "Press"];

const schema = z.object({
  name: z.string().trim().min(1, "Add your name, so I know who I am writing to.").max(100, "That name is too long for the form."),
  email: z.string().trim().email("That does not look like an email address. Check it and try again.").max(255),
  topic: z.string().max(100),
  message: z.string().trim().min(10, "Tell me a bit more, at least a sentence.").max(2000, "That is over 2,000 characters. Send me the short version."),
});
type Field = keyof z.infer<typeof schema>;

const box = "w-full rounded-xl border border-input bg-background px-4 text-base text-foreground";

const Contact = () => {
  usePage("/contact");
  const [params] = useSearchParams();
  const preset = params.get("service");
  const [form, setForm] = useState({ name: "", email: "", topic: preset || "General", message: "" });
  const [errors, setErrors] = useState<Partial<Record<Field | "send", string>>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const set = (field: Field) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const found: typeof errors = {};
      for (const i of parsed.error.issues) found[i.path[0] as Field] ??= i.message;
      setErrors(found);
      document.getElementById(`c-${String(parsed.error.issues[0].path[0])}`)?.focus();
      return;
    }
    setErrors({});
    setState("sending");
    try {
      const { supabase } = await import("@/integrations/supabase/client");
      const { name, email, topic, message } = parsed.data;
      const { error } = await supabase.from("contact_submissions").insert({ name, email, topic, message });
      if (error) throw error;
      trackForm("contact");
      setState("sent");
    } catch {
      setState("idle");
      setErrors({ send: `That did not go through. Try again, or write to ${SITE.email}.` });
    }
  };

  const Problem = ({ field }: { field: Field }) =>
    errors[field] ? (
      <p id={`c-${field}-error`} role="alert" className="mt-2 text-sm text-destructive">
        {errors[field]}
      </p>
    ) : null;
  const wired = (field: Field) => ({ id: `c-${field}`, value: form[field], onChange: set(field), "aria-invalid": !!errors[field], "aria-describedby": errors[field] ? `c-${field}-error` : undefined });

  return (
    <>
      <PageTop
        tone="on-amber"
        title="Let's talk."
        lead={
          <>
            <p>A question about a product or the course, something that did not work, or just hello. This reaches me.</p>
            <p>
              For the full system installed at your company, see{" "}
              <a href={SIGHT_URL} className="underline underline-offset-4">
                SIGHT
              </a>
              .
            </p>
          </>
        }
      />

      <section className="wrap band grid gap-16 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-20">
        <div>
          <h2 className="t-title">Write to me</h2>
          {state === "sent" ? (
            <div role="status" className="panel mt-8 bg-[#CFE6E2] p-8 sm:p-10">
              <p className="t-name font-display font-semibold">Sent.</p>
              <p className="mt-2 text-lg">I usually reply within 48 hours.</p>
              <button type="button" onClick={() => { setForm({ name: "", email: "", topic: "General", message: "" }); setState("idle"); }} className="link mt-5 py-1 font-semibold">
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-8 space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="c-name" className="mb-2 block font-medium">
                    Name
                  </label>
                  <input {...wired("name")} autoComplete="name" className={`${box} min-h-[56px]`} />
                  <Problem field="name" />
                </div>
                <div>
                  <label htmlFor="c-email" className="mb-2 block font-medium">
                    Email
                  </label>
                  <input {...wired("email")} type="email" inputMode="email" autoComplete="email" className={`${box} min-h-[56px]`} />
                  <Problem field="email" />
                </div>
              </div>
              <div>
                <label htmlFor="c-topic" className="mb-2 block font-medium">
                  What's this about?
                </label>
                <select {...wired("topic")} className={`${box} min-h-[56px]`}>
                  {(preset && !TOPICS.includes(preset) ? [preset, ...TOPICS] : TOPICS).map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="c-message" className="mb-2 block font-medium">
                  Message
                </label>
                <textarea {...wired("message")} rows={7} className={`${box} resize-y py-3.5 leading-relaxed`} />
                <Problem field="message" />
              </div>
              {errors.send && (
                <p role="alert" className="text-destructive">
                  {errors.send}
                </p>
              )}
              <button type="submit" disabled={state === "sending"} className="btn btn-main disabled:opacity-60">
                {state === "sending" ? "Sending" : "Send message"}
              </button>
            </form>
          )}
        </div>

        <div className="space-y-12">
          <dl className="space-y-5 text-lg">
            {[["Email", SITE.email], ["Based in", SITE.location], ["Usually replies", "Within 48 hours"]].map(([t, d]) => (
              <div key={t}>
                <dt className="text-base text-muted-foreground">{t}</dt>
                <dd className="break-words font-medium">{t === "Email" ? <a href={`mailto:${d}`} className="link">{d}</a> : d}</dd>
              </div>
            ))}
          </dl>
          <div id="orders" className="space-y-4 leading-relaxed text-muted-foreground">
            <h2 className="t-name text-foreground">Orders, refunds and complaints</h2>
            <p>
              For anything about the <PageLink to="/products">products</PageLink>, write to <SellerEmail />. It helps to add the payment id from your Razorpay receipt.
            </p>
            <SellerDetails />
            <p>
              Complaints and grievance officer: {SELLER.legalName}, at the same email and phone. A complaint is acknowledged within 48 hours and resolved within one month.
            </p>
            <p className="flex flex-wrap gap-x-5 gap-y-1">
              <PageLink to="/refund-policy">Refunds and cancellation</PageLink>
              <PageLink to="/delivery">Delivery</PageLink>
              <PageLink to="/terms">Terms</PageLink>
            </p>
          </div>
          <p>
            <Link to="/workbook" className="link py-1 font-semibold">
              Looking for the free workbook?
            </Link>
          </p>
        </div>
      </section>
    </>
  );
};

export default Contact;

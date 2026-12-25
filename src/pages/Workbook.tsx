import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Wordmark } from "@/components/Brand";
import { supabase } from "@/integrations/supabase/client";
import { track, utmParams } from "@/lib/analytics";
import { COURSE, WORKBOOK, SITE } from "@/lib/data";
import { usePage } from "@/lib/usePage";
import { checkoutAddress } from "@/tracking";

/**
 * sightofanshul.com/workbook - the one lead capture in the entire release plan.
 * Spec: Socials/ai-sight-free-release/02-website-endpoint.md
 *
 * ONE JOB: email in, workbook out. The link in 15 video descriptions points
 * here, so nothing on this page competes with that. No nav above the fold, no
 * portfolio pieces, no project grid - the "who made this" block is below, for
 * the people who scroll, and the people who came for the PDF never have to.
 *
 * THIS PAGE HAS NO FORM OF ITS OWN, DELIBERATELY. Capture and delivery both
 * live in Socioverse Planets: the workbook is a zero-price DOWNLOAD product
 * there, its checkout collects the billing email, and that email IS the lead.
 * A form here would mean a second contact database and a sync to own forever,
 * which is the thing handoff 05 says not to build. It would also make somebody
 * type their address twice, and the two copies could differ - consent recorded
 * against one address, the PDF sent to another.
 *
 * So the page does exactly one thing before handing over: it takes consent.
 *
 *  1. Sending the workbook IS the transaction. They asked, we send. There is no
 *     checkbox for it and there must never be one - Continue is enabled from
 *     the moment the page loads.
 *  2. Marketing email is separate, optional and UNTICKED. If the workbook were
 *     conditional on it the consent would not be freely given, which is shaky
 *     under GDPR, and it would cost the signups from people who only want
 *     the PDF.
 *
 * The consent event is recorded before the email exists, so it carries a
 * `consentToken` instead. That token goes to Planets with the checkout, and the
 * order it produces is matched back to this consent afterwards. See
 * `workbook_unreconciled_consent` for the queue that proves it is working.
 */

export const MARKETING_CONSENT_WORDING =
  "Also email me about what I'm building - AI systems, what worked, what broke. One email a week at most. Unsubscribe any time.";
const CONSENT_VERSION = "v2-planets";

const Workbook = () => {
  usePage("/workbook");
  const [marketing, setMarketing] = useState(false); // UNTICKED. Leave it that way.
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consentToken, setConsentToken] = useState<string | null>(null);
  const consentRef = useRef<HTMLDivElement>(null);
  const checkoutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    track("page_view");
  }, []);

  // form_view is counted separately from page_view on purpose: the gap between
  // them is people who landed and never scrolled far enough to see the ask,
  // which is a different problem from people who saw it and did not continue.
  useEffect(() => {
    const node = consentRef.current;
    if (!node) return;
    let fired = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (!fired && entries.some((e) => e.isIntersecting)) {
          fired = true;
          track("form_view");
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  // Scroll the checkout into view once it exists, so on a phone the Continue
  // click visibly does something rather than changing a screenful below the fold.
  useEffect(() => {
    if (!consentToken) return;
    // Guarded rather than called straight: some embedded webviews do not
    // implement scrollIntoView, and a throw in this effect would take the
    // checkout panel down with it. A missed scroll is survivable, a blank
    // checkout on this page is not.
    const node = checkoutRef.current;
    if (typeof node?.scrollIntoView === "function") {
      node.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [consentToken]);

  const handoff = async () => {
    setError(null);
    setLoading(true);
    const token = crypto.randomUUID();

    try {
      // Recorded server-side so the IP and the timestamp are observed rather
      // than reported. A failure here must not block delivery: somebody who
      // came for a free PDF should not be stopped by our bookkeeping, so the
      // catch below still hands them to the checkout.
      const { error: fnError } = await supabase.functions.invoke("workbook-signup", {
        body: {
          consentToken: token,
          marketingConsent: marketing,
          consentWording: MARKETING_CONSENT_WORDING,
          consentVersion: CONSENT_VERSION,
          referrer: document.referrer || null,
          utm: utmParams(),
          source: "workbook",
        },
      });
      if (fnError) throw fnError;
      track("submit", { marketing });
    } catch (err) {
      track("submit_error");
      console.warn("consent not recorded", err);
      if (marketing) {
        // Only worth saying out loud when they asked for something we may now
        // fail to give them. The workbook itself is unaffected either way.
        setError("I could not save your email preference just now - the workbook below still works.");
      }
    } finally {
      setConsentToken(token);
      setLoading(false);
    }
  };

  return (
    <div className="p-2 sm:p-3">
      <section className="panel on-teal">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-9 sm:px-10 md:py-14 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:gap-16">
          <div>
            <Wordmark reversed className="max-w-[150px]" />
            <h1 className="t-hero mt-9">
              <span className="relative z-10 block">The AI Sight</span>
              <span className="behind-line block text-brand">workbook.</span>
            </h1>
            <p className="mt-5 max-w-[50ch] text-lg leading-relaxed text-muted-foreground">
              Free. No catch, and I mean that. One PDF, {WORKBOOK.sections} sections, to go with the course. The lectures are free on
              YouTube. This is the thing you keep open next to them, so you are not pausing every thirty seconds to retype a command.
            </p>
            <ul className="mt-7 hidden list-disc space-y-2 pl-5 lg:block">
              {WORKBOOK.contents.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>

          {/* Consent, then the handoff to Planets */}
          <div ref={consentRef}>
            <div ref={checkoutRef}>
              {consentToken ? (
                <Checkout />
              ) : (
                <div className="on-noon rounded-[1.75rem] p-6 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.7)] [color-scheme:light] sm:p-9">
                  <h2 className="t-name">Before I hand it over.</h2>
                  <p className="mt-2 leading-relaxed text-muted-foreground">
                    One box, and it is optional. Then you put in an email on the next step and the workbook lands in your inbox.
                  </p>

                  {/*
                    SEPARATE FROM DELIVERY, AND UNTICKED. Do not default this to true, do not gate Continue on it, and do not reword the
                    label without changing MARKETING_CONSENT_WORDING with it: the string that is stored has to be the string that was read.
                  */}
                  <div className="mt-6 flex items-start gap-3 rounded-2xl bg-paper p-5">
                    <Checkbox id="wb-marketing" checked={marketing} onCheckedChange={(v) => setMarketing(v === true)} className="mt-0.5 h-6 w-6 rounded-[6px] border-2 border-foreground/60" />
                    <label htmlFor="wb-marketing" className="cursor-pointer leading-relaxed">
                      {MARKETING_CONSENT_WORDING}
                    </label>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    Leave it unticked and you still get the workbook. It is not a condition of anything. You would just get the one email with
                    your download in it and nothing after that.
                  </p>

                  {error && (
                    <p role="alert" className="mt-4 text-destructive">
                      {error}
                    </p>
                  )}

                  <button type="button" onClick={handoff} disabled={loading} className="btn btn-main mt-6 w-full disabled:opacity-60">
                    {loading ? "One moment" : "Continue"}
                  </button>
                  <p className="mt-4 text-center text-sm">
                    <Link to="/privacy" className="underline underline-offset-4">
                      What I do with your email
                    </Link>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1200px] gap-12 px-3 py-16 sm:px-8 md:grid-cols-2 md:gap-16 md:py-24">
        <div className="lg:hidden">
          <h2 className="t-name">What's in it</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-lg">
            {WORKBOOK.contents.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="t-title">Who made this</h2>
          <div className="mt-5 max-w-[54ch] space-y-4 text-lg leading-relaxed text-muted-foreground">
            <p>I'm Anshul Rastogi. I'm in Delhi, and I run several businesses on my own. I build the systems they run on, and then I show people exactly how they work.</p>
            <p>
              I put a price of Rs 999 on this course and sold zero copies of it. So it went out free instead. That is the whole story, and
              this workbook is the only thing I am asking for an email in exchange for.
            </p>
          </div>
        </div>
        <div className="self-end">
          <h2 className="t-name">The course</h2>
          <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
            {COURSE.lectures} lectures, {COURSE.runtime}, free on YouTube.
          </p>
          <p className="mt-5 flex flex-wrap gap-x-7 gap-y-2">
            <a href={COURSE.playlist} className="link py-1 font-semibold">
              The free playlist
            </a>
            <Link to="/about" className="link py-1 font-semibold">
              More about me
            </Link>
          </p>
        </div>
      </section>

      {/* The site's own footer sells things, so it stays off this page. */}
      <footer className="mx-auto flex max-w-[1200px] flex-col gap-3 border-t border-border px-3 py-7 text-sm text-muted-foreground sm:flex-row sm:justify-between sm:px-8">
        <span suppressHydrationWarning>
          © {new Date().getFullYear()} {SITE.fullName}
        </span>
        <span className="flex gap-6">
          {[["/privacy", "Privacy"], ["/unsubscribe", "Unsubscribe"], ["/contact", "Contact"]].map(([to, label]) => (
            <Link key={to} to={to} className="py-1 hover:text-foreground">
              {label}
            </Link>
          ))}
        </span>
      </footer>
    </div>
  );
};

/**
 * The Socioverse Planets checkout for the zero-price workbook product.
 *
 * Embedded rather than linked so the visitor never leaves the page they were
 * sent to. A direct link sits underneath regardless: an iframe can be blocked
 * by the browser, by an extension, or by Planets' own frame policy, and a
 * silent empty box on the one page the whole release funnels into is the worst
 * possible failure. If the URL is not configured yet the panel says so plainly
 * instead of rendering a broken frame.
 */
const Checkout = () => {
  const url = WORKBOOK.planetsUrl;
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(720);
  // The storefront page is what the "new tab" link should open; only the frame
  // wants ?embed=1, which strips the site chrome and starts the height handshake.
  // The frame also carries the visit's ad tags. Fixed on mount: a new src would
  // reload the checkout under somebody typing in it.
  const [embedUrl] = useState(() => url && checkoutAddress(url.includes("?") ? `${url}&embed=1` : `${url}?embed=1`));

  /**
   * Planets posts its rendered height back so the frame is not a fixed box with
   * its own scrollbar. Two guards, both load-bearing: the origin has to be the
   * Socioverse one, and the message has to come from THIS frame - any page on
   * the site can postMessage at us, and without the source check one of them
   * could drive the height of the checkout.
   *
   * If the message never arrives the initial 720 stands, which is the height
   * Socioverse's own embed snippet ships as its default.
   */
  useEffect(() => {
    if (!url) return;
    let expected: string;
    try {
      expected = new URL(url).origin;
    } catch {
      return;
    }

    const onMessage = (e: MessageEvent) => {
      if (e.origin !== expected) return;
      if (e.source !== frameRef.current?.contentWindow) return;
      const data = e.data as { type?: string; height?: unknown } | null;
      if (!data || data.type !== "socioverse:embed-height") return;
      const next = Number(data.height);
      if (Number.isFinite(next) && next > 200) setHeight(next);
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [url]);

  if (!url) {
    return (
      <div className="on-noon rounded-[1.75rem] p-7 [color-scheme:light] sm:p-10">
        <h2 className="t-name mb-3">Almost there.</h2>
        <p className="leading-relaxed text-muted-foreground">
          The download is not switched on yet. Email{" "}
          <a href={`mailto:${SITE.email}`} className="text-brand underline underline-offset-2">
            {SITE.email}
          </a>{" "}
          and I will send you the workbook directly - that is on me, not you.
        </p>
      </div>
    );
  }

  return (
    <div className="on-noon rounded-[1.75rem] p-4 [color-scheme:light] sm:p-6">
      <div className="px-2 pb-3 text-muted-foreground">
        Put in an email and it is yours. Free, no card.
      </div>

      <div className="rounded-2xl overflow-hidden bg-background/60 border border-border/60">
        <iframe
          ref={frameRef}
          src={embedUrl}
          title="Get the AI Sight workbook"
          className="w-full border-0 block"
          style={{ height }}
          scrolling="no"
          loading="eager"
          allow="payment"
          onLoad={() => track("download")}
        />
      </div>

      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 flex items-center justify-center gap-1.5 py-1 text-sm underline underline-offset-4"
      >
        Not loading? Open it in a new tab <ExternalLink className="w-3 h-3" />
      </a>
    </div>
  );
};

export default Workbook;

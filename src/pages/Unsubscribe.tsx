import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SITE } from "@/lib/data";
import { usePage } from "@/lib/usePage";

/**
 * Two lists end here. The emails after a purchase come from my own system: their link carries ?u=<token>, and the button below stops them.
 * The course emails come from Socioverse, which owns that list; each of those carries its own one-click link, and this page says so instead
 * of showing a button that does nothing. No navbar, no signup, no pitch.
 */
type State = "ask" | "working" | "stopped" | "unknown" | "unavailable";

const Unsubscribe = () => {
  usePage("/unsubscribe");
  // Read after the first draw: the built page has no address, and React must find on screen what it would draw itself.
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => setToken(new URLSearchParams(window.location.search).get("u")), []);
  return (
    <section className="p-2 sm:p-3">
      <div className="panel on-morning grid min-h-[calc(100svh-1.5rem)] items-center">
        <div className="mx-auto max-w-[44rem] px-5 py-16 sm:px-10">
          {token ? <StopEmails token={token} /> : <HowTo />}
          <Link to="/" className="btn btn-line mt-9">
            Back to the site
          </Link>
        </div>
      </div>
    </section>
  );
};

const Title = ({ children }: { children: string }) => <h1 className="t-hero !text-[clamp(2.4rem,1.7rem+3vw,4rem)]">{children}</h1>;

const MailMe = () => (
  <a href={`mailto:${SITE.email}`} className="font-semibold underline underline-offset-4">
    {SITE.email}
  </a>
);

const StopEmails = ({ token }: { token: string }) => {
  const [state, setState] = useState<State>("ask");
  const stop = async () => {
    setState("working");
    try {
      const res = await fetch(`/api/unsubscribe?u=${encodeURIComponent(token)}`, { method: "POST" });
      const { state: answer } = (await res.json()) as { state?: State };
      setState(answer === "stopped" || answer === "unknown" ? answer : "unavailable");
    } catch {
      setState("unavailable");
    }
  };
  if (state === "stopped")
    return (
      <div role="status">
        <Title>Stopped.</Title>
        <p className="mt-7 text-lg leading-relaxed">You won't get any more of these emails. What you bought keeps working from the same link.</p>
      </div>
    );
  return (
    <>
      <Title>Stop these emails?</Title>
      <p className="mt-7 text-lg leading-relaxed">You get them because you bought Run Your Company From One Chat. What you bought keeps working either way.</p>
      <button type="button" className="btn btn-main mt-9" disabled={state === "working"} onClick={() => void stop()}>
        Stop these emails
      </button>
      <p role="status" className="mt-6 text-lg leading-relaxed">
        {state === "unknown" && <>This link does not belong to anybody. Part of it may be missing. Copy the whole link again, or mail me at <MailMe />.</>}
        {state === "unavailable" && <>That did not go through. Try again in a minute, or mail me at <MailMe /> and I will take you off by hand.</>}
      </p>
    </>
  );
};

const HowTo = () => (
  <>
    <Title>Getting off the list.</Title>
    <div className="mt-7 space-y-5 text-lg leading-relaxed">
      <p>
        Every email I send has an unsubscribe link at the bottom, and most mail clients also show an unsubscribe button at the top.
        Either one works on its own, without you logging in to anything.
      </p>
      <p>
        If you cannot find the email, or the link does not work, mail me at <MailMe /> and I will take you off by hand. You should not have
        to fight a website to stop getting email from it.
      </p>
      <p className="text-muted-foreground">
        Worth saying: the course is free on YouTube and the workbook link keeps working. None of that needed an email address anyway.
      </p>
    </div>
  </>
);

export default Unsubscribe;

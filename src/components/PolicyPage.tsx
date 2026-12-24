import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Reveal } from "@/components/PageTransition";
import { SELLER } from "@/lib/seller";
import { TERMS_UPDATED } from "@/lib/saleTerms";

const link = "text-brand underline underline-offset-2";

/** The shell of the terms, refund and delivery pages. Same look as /privacy. */
export const PolicyPage = ({ name, title, children }: { name: string; title: ReactNode; children: ReactNode }) => {
  useEffect(() => {
    document.title = `${name} · Sight of Anshul`;
  }, [name]);

  return (
    <section className="container py-20 max-w-2xl">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-widest text-brand mb-4">// {name}</p>
        <h1 className="font-display text-4xl md:text-6xl font-semibold leading-[0.95] mb-4">{title}</h1>
        <p className="font-mono text-xs text-muted-foreground mb-12">Last updated · {TERMS_UPDATED}</p>
      </Reveal>
      <div className="space-y-10 text-muted-foreground leading-relaxed">{children}</div>
    </section>
  );
};

/** No scroll animation on purpose: the terms are readable the moment the page opens. */
export const PolicySection = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h2 className="font-display text-2xl font-semibold text-foreground mb-3">{title}</h2>
    <div className="space-y-4">{children}</div>
  </section>
);

export const PageLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className={link}>{children}</Link>
);

export const SellerEmail = () => (
  <a href={`mailto:${SELLER.email}`} className={link}>{SELLER.email}</a>
);

export const SellerPhone = () => (
  <a href={SELLER.phoneHref} className={`${link} whitespace-nowrap`}>{SELLER.phone}</a>
);

/** Who the buyer is paying, and how to reach him. */
export const SellerDetails = () => (
  <address className="not-italic glass rounded-2xl p-5 space-y-1">
    <div className="font-semibold text-foreground">{SELLER.legalName}, trading as {SELLER.tradeName}</div>
    {SELLER.addressLines.map((line) => <div key={line}>{line}</div>)}
    <div>Email: <SellerEmail /></div>
    <div>Phone: <SellerPhone /></div>
  </address>
);

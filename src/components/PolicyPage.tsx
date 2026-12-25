import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { SELLER } from "@/lib/seller";
import { TERMS_UPDATED } from "@/lib/saleTerms";
import { usePage } from "@/lib/usePage";

const link = "text-foreground underline decoration-primary decoration-2 underline-offset-4";

/** The shell of the terms, refund, delivery and privacy pages. Plain on purpose: these pages are read, not sold. */
export const PolicyPage = ({ name, title, children }: { name: string; title: ReactNode; children: ReactNode }) => {
  usePage(useLocation().pathname.replace(/\/+$/, ""));
  return (
    <div data-page={name}>
      <section className="p-2 sm:p-3">
        <div className="panel on-morning">
          <div className="mx-auto max-w-[52rem] px-5 pb-12 pt-32 sm:px-8 md:pb-16 md:pt-44">
            <h1 className="t-title !text-[clamp(2.3rem,1.6rem+2.8vw,3.9rem)]">{title}</h1>
            <p className="mt-5 text-muted-foreground">Last updated on {TERMS_UPDATED}</p>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-[52rem] space-y-12 px-5 py-16 text-lg leading-relaxed text-muted-foreground sm:px-8 md:py-24">{children}</div>
    </div>
  );
};

/** No scroll animation on purpose: the terms are readable the moment the page opens. */
export const PolicySection = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h2 className="t-name mb-3 text-foreground">{title}</h2>
    <div className="space-y-4">{children}</div>
  </section>
);

export const PageLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className={link}>
    {children}
  </Link>
);

export const SellerEmail = () => (
  <a href={`mailto:${SELLER.email}`} className="underline decoration-2 underline-offset-4">
    {SELLER.email}
  </a>
);

export const SellerPhone = () => (
  <a href={SELLER.phoneHref} className={`${link} whitespace-nowrap`}>
    {SELLER.phone}
  </a>
);

/** Who the buyer is paying, and how to reach him. */
export const SellerDetails = () => (
  <address className="space-y-1 rounded-2xl bg-paper p-6 not-italic">
    <div className="font-semibold text-foreground">
      {SELLER.legalName}, trading as {SELLER.tradeName}
    </div>
    {SELLER.addressLines.map((line) => (
      <div key={line}>{line}</div>
    ))}
    <div>
      Email: <SellerEmail />
    </div>
    <div>
      Phone: <SellerPhone />
    </div>
  </address>
);

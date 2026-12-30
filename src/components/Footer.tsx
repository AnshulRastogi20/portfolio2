import { Link } from "react-router-dom";
import { Github, Instagram, Linkedin, Twitter, Youtube } from "lucide-react";
import { BUSINESS_PACK, LISTED, LIVE_CALL, SIGHT_URL } from "@/lib/catalog";
import { SITE } from "@/lib/data";
import { productForSale } from "@/lib/productsForSale";
import { PriceTag } from "./Buy";
import { SignupForm } from "./SignupForm";
import { Wordmark } from "./Brand";

const SOCIALS = [
  { Icon: Youtube, href: SITE.socials.youtube, label: "YouTube" },
  { Icon: Instagram, href: SITE.socials.instagram, label: "Instagram" },
  { Icon: Linkedin, href: SITE.socials.linkedin, label: "LinkedIn" },
  { Icon: Twitter, href: SITE.socials.twitter, label: "X" },
  { Icon: Github, href: SITE.socials.github, label: "GitHub" },
];

const SITE_LINKS: [string, string][] = [
  ["/about", "About"],
  ["/now", "Now"],
  ["/work", "Work"],
  ["/skills", "Projects and skills"],
  ["/services", "Systems built"],
  ["/achievements", "Awards"],
  ["/reviews", "Reviews"],
  ["/blog", "Blog"],
  ["/newsletter", "Newsletter"],
  ["/resume", "Resume"],
  ["/careers", "Careers"],
  ["/coaching", "One to one"],
  ["/contact", "Contact"],
];
const LEGAL: [string, string][] = [
  ["/terms", "Terms"],
  ["/refund-policy", "Refunds and cancellation"],
  ["/delivery", "Delivery"],
  ["/privacy", "Privacy"],
  ["/unsubscribe", "Unsubscribe"],
];
const FREE_LINKS: [string, string][] = [
  ["/courses", "AI Sight course"],
  ["/workbook", "Course workbook"],
];

const Column = ({ title, links, wide }: { title: string; links: [string, string][]; wide?: boolean }) => (
  <div>
    <h2 className="mb-3 text-lg">{title}</h2>
    <ul className={wide ? "grid grid-cols-2 gap-x-6" : ""}>
      {links.map(([to, label]) => (
        <li key={to}>
          <Link to={to} className="inline-block py-1.5 text-muted-foreground hover:text-foreground">
            {label}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

export const Footer = () => (
  <footer className="px-2 pb-2 sm:px-3 sm:pb-3">
    <div className="panel on-night">
    <div className="wrap pb-10 pt-16 md:pt-24">
      <p className="t-hero mb-14 max-w-[15ch] md:mb-20 font-display font-semibold">
        Perspective is everything. <span className="text-brand">Let's see it differently.</span>
      </p>
      <div className="grid gap-12 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5">
          <Wordmark reversed className="max-w-[210px]" />
          <div className="mt-9 max-w-md">
            <SignupForm context="footer" ctaLabel="Join" label="Get my emails" />
          </div>
        </div>
        <div className="md:col-span-4 md:pl-6">
          <h2 className="mb-3 text-lg">
            <Link to="/products" className="link inline-block py-1">
              Products and prices
            </Link>
          </h2>
          <ul>
            {[...LISTED, BUSINESS_PACK, LIVE_CALL].map((p) => (
              <li key={p.id}>
                <Link to={p.path} className="flex items-baseline justify-between gap-4 py-1.5 text-muted-foreground hover:text-foreground">
                  <span>{p.name}</span>
                  <span className="shrink-0 text-right tabular-nums text-foreground">{p.id !== "one-chat" && !productForSale(p.id).checkoutUrl ? "Not on sale yet" : <PriceTag id={p.id} />}</span>
                </Link>
              </li>
            ))}
            <li>
              <a href={SIGHT_URL} className="block py-1.5 text-muted-foreground hover:text-foreground">
                SIGHT, the full system
              </a>
            </li>
          </ul>
        </div>
        <div className="space-y-9 md:col-span-3">
          <Column title="Free" links={FREE_LINKS} />
          <Column title="Everything else" links={SITE_LINKS} wide />
        </div>
      </div>
      <div className="mt-14 flex flex-col-reverse gap-5 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="t-small flex flex-wrap items-center gap-x-5 gap-y-1">
          <span className="py-1" suppressHydrationWarning>
            © {new Date().getFullYear()} {SITE.fullName}
          </span>
          {LEGAL.map(([to, label]) => (
            <Link key={to} to={to} className="py-1 hover:text-foreground">
              {label}
            </Link>
          ))}
        </p>
        <ul className="-ml-3 flex">
          {SOCIALS.map(({ Icon, href, label }) => (
            <li key={label}>
              <a href={href} aria-label={label} className="grid h-11 w-11 place-items-center text-muted-foreground hover:text-foreground">
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
    </div>
  </footer>
);

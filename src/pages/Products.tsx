import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Reveal } from "@/components/PageTransition";
import { PageLink, SellerEmail } from "@/components/PolicyPage";
import { Button } from "@/components/ui/button";
import { CALL_REFUND, CALL_WORKING, DOWNLOAD_REFUND } from "@/lib/saleTerms";
import { inrPrice, PAYMENT_OPEN, PRODUCTS_FOR_SALE, type ProductId } from "@/lib/productsForSale";
import { SELLER } from "@/lib/seller";
import { BuyLink, Price } from "@/tracking";

/** What each product is. Names and prices come from productsForSale.ts. `coming` is for a product whose files are not finished. */
const ABOUT: Record<ProductId, { line: string; inside: string; coming?: string }> = {
  "one-chat": {
    line: "Run your daily work from one chat that knows your company.",
    inside: "A setup folder for the Claude app on your computer. It learns your prices, your rules and how you write, then drafts replies, posts and weekly reviews. You need a paid Claude plan.",
  },
  "ai-product": {
    line: "You can build things with AI. This is how you sell one to somebody who owes you nothing.",
    inside: "The real story of Trikaal, my own product, in a 38-page PDF, with files to use for your own idea.",
  },
  "reel-factory": {
    line: "Make captioned reels on your own computer without filming.",
    inside: "An installable kit that turns a topic into a finished reel.",
    coming: "Coming. I am still finishing the files.",
  },
  "comment-to-customer": {
    line: "Turn a comment on your reel into a conversation, and the conversation into a sale.",
    inside: "A 36-page PDF, ten message flows already written, and a prompt to rewrite them for your business.",
  },
  "live-call": {
    line: "You share your screen. We set it up on your computer, with your company in it.",
    inside: "One hour by video, one buyer at a time. Includes Run Your Company From One Chat. You need a paid Claude plan already active.",
  },
};

const Products = () => {
  useEffect(() => {
    document.title = "Products and prices · Sight of Anshul";
  }, []);

  return (
    <section className="container py-20">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-widest text-brand mb-4">// Products and prices</p>
        <h1 className="font-display text-5xl md:text-7xl font-semibold leading-[0.95] mb-6 max-w-4xl">
          Four downloads, <br />
          <span className="text-gradient">and one live call.</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mb-6">
          One payment each, no subscription. Buyers in India pay the rupee price, with GST included. Everyone else pays in US dollars.
        </p>
        {!PAYMENT_OPEN && (
          <p className="glass-strong rounded-2xl p-5 max-w-2xl mb-12">
            <strong>Payment is not open yet.</strong> You can see everything here, but you can't buy it today. Questions
            before then: <SellerEmail />.
          </p>
        )}
      </Reveal>

      <div className="grid md:grid-cols-2 gap-6 mb-16">
        {PRODUCTS_FOR_SALE.map((p) => {
          const about = ABOUT[p.id];
          const call = p.id === "live-call";
          return (
            <Reveal key={p.id} className={call ? "md:col-span-2" : undefined}>
              <article id={p.id} className="glass rounded-3xl p-7 md:p-8 h-full flex flex-col">
                <h2 className="font-display text-2xl font-semibold mb-3">{p.name}</h2>
                <p className="mb-5">
                  <span className="font-display text-3xl font-semibold text-gradient">${p.price}</span>
                  <span className="text-muted-foreground"> or {inrPrice(p)} in India</span>
                </p>
                <p className="mb-3">{about.line}</p>
                <p className="text-muted-foreground mb-5">{about.inside}</p>
                {call && (
                  <div className="text-muted-foreground mb-5">
                    <p className="mb-2">We are done when both of these are true:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      {CALL_WORKING.map((line) => <li key={line}>{line}</li>)}
                    </ul>
                  </div>
                )}
                <p className="text-sm text-muted-foreground mb-5">{call ? CALL_REFUND : DOWNLOAD_REFUND}</p>
                <div className="mt-auto">
                  {about.coming ? (
                    <p className="font-medium text-brand">{about.coming}</p>
                  ) : p.checkoutUrl ? (
                    <Button asChild className="rounded-full">
                      <BuyLink product={p.id}>Buy for <Price product={p.id} /></BuyLink>
                    </Button>
                  ) : (
                    <p className="font-medium text-brand">Not on sale yet</p>
                  )}
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>

        <div className="max-w-2xl space-y-4 text-muted-foreground">
          <p>
            Everything is digital, so nothing is posted. Before you buy, read the <PageLink to="/terms">terms</PageLink>,{" "}
            <PageLink to="/refund-policy">refunds and cancellation</PageLink> and <PageLink to="/delivery">delivery</PageLink>.
            Sold by {SELLER.legalName}, trading as {SELLER.tradeName}. <PageLink to="/contact">Contact details</PageLink>.
          </p>
          <p>
            Want it installed for your whole company? That is SIGHT, by Up N Running:{" "}
            <a href="https://www.upnrunning.in/sight" className="text-brand underline underline-offset-2">see how it works</a>.
          </p>
          <p>
            The AI Sight course is free on YouTube, and so is <Link to="/workbook" className="text-brand underline underline-offset-2">its workbook</Link>.
          </p>
        </div>
    </section>
  );
};

export default Products;

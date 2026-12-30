import { Link } from "react-router-dom";
import { PolicyPage, PolicySection as Section, SellerDetails, SellerEmail } from "@/components/PolicyPage";
import { SITE } from "@/lib/data";
import { BUYER_FILMS, FILMS } from "@/lib/films";
import { PAYMENT_OPEN, productForSale } from "@/lib/productsForSale";
import { askAgain } from "@/tracking";
import { MARKETING_CONSENT_WORDING } from "./Workbook";

/**
 * This has to be true rather than boilerplate. It describes what supabase/functions/workbook-signup, src/components/SignupForm.tsx,
 * src/lib/analytics.ts and src/tracking do today. If any of them changes, this changes.
 */
const Privacy = () => (
  <PolicyPage name="Privacy" title={<>What I collect, and why.</>}>
    <Section title="The short version">
      <p>
        I run this site myself. I do not show ads on it and I do not sell your details.
        I hold an email address to send the thing that address was given to me for, to
        look after an order you placed, or to follow up on it a few times. I do count visits, and I use the Meta pixel to see which of my
        own ads work; both are explained under Analytics, and you can say no to them. If you want your record deleted, email me at{" "}
        <a href={`mailto:${SITE.email}`} className="text-foreground underline decoration-primary decoration-2 underline-offset-4">
          {SITE.email}
        </a>{" "}
        and I will do it.
      </p>
    </Section>

    <Section title="When you ask for the workbook">
      <p className="mb-4">
        There are two steps at{" "}
        <Link to="/workbook" className="text-foreground underline decoration-primary decoration-2 underline-offset-4">/workbook</Link>,
        and they store different things.
      </p>
      <p className="mb-3">
        <strong className="text-foreground">Step one, the consent box.</strong> When you press
        Continue, before you have typed an email anywhere, I record:
      </p>
      <ul className="list-disc pl-5 space-y-2">
        <li>Whether you ticked the marketing box, and the exact wording that was on screen next to it.</li>
        <li>The time, in UTC.</li>
        <li>Your IP address and browser user-agent, as seen by the server.</li>
        <li>Where you came from - the referring page and any utm tags, so I can tell which video sent you.</li>
        <li>A random one-time reference, so this can be matched to the download you then request.</li>
      </ul>
      <p className="mt-3 mb-3">
        No email address, because at that point I do not have one. The IP, the time and
        the wording exist together for one reason: they are the record of what you
        actually agreed to. If you ever ask me to prove I had permission to email you,
        that record is the answer, and it is not used for anything else.
      </p>
      <p>
        <strong className="text-foreground">Step two, the download.</strong> The checkout
        that appears is Socioverse, which is a product I built and run myself. It takes
        your email so it can send you the workbook, and that is where your address is
        stored. It is not passed to anyone else.
      </p>
    </Section>

    <Section title="The two things are separate">
      <p className="mb-4">
        Sending you the workbook is the thing you asked for, so there is no checkbox
        for it. Marketing email is a different question, and it is its own unticked
        box that reads:
      </p>
      <blockquote className="rounded-2xl bg-paper p-6 text-foreground">
        {MARKETING_CONSENT_WORDING}
      </blockquote>
      <p className="mt-4">
        If you leave it unticked you get one email - the one with the workbook link -
        and nothing after it, ever. Ticking it is never a condition of getting the
        workbook.
      </p>
    </Section>

    <Section title="Unsubscribing">
      <p>
        Every marketing email carries an unsubscribe link at the bottom, and most mail
        clients show an unsubscribe button at the top as well. Either works on its own,
        immediately, without logging in to anything. There is also an{" "}
        <Link to="/unsubscribe" className="text-foreground underline decoration-primary decoration-2 underline-offset-4">
          unsubscribe page
        </Link>{" "}
        if you have lost the email. Unsubscribing stops the list; it does not delete the
        consent record, because a record that disappears when withdrawn is not much of a
        record. Ask me and I will delete that too.
      </p>
    </Section>

    <Section title="Analytics">
      <p className="mb-4">
        <strong className="text-foreground">My own counts.</strong> I record which pages
        are opened, which links and buttons are clicked, that a form was saved, and how far
        a film was watched. Each record carries a random id kept in your browser tab for
        the length of the visit, plus the page, the site you came from and any campaign
        tags in the link. It never holds your name, your email or anything you typed, and
        the id is gone when you close the tab. If you start a payment, one record also
        holds the order number, so I can see which visit led to a sale.
        On your order page I count only two things: how far the film about SIGHT was watched, and a click on the
        link to the free call. The address of that page is never recorded.
      </p>
      <p className="mb-4">
        <strong className="text-foreground">The Meta pixel.</strong> Meta (Facebook and
        Instagram) is told when a page is opened, when a product is viewed and when a
        checkout is opened. It sets its own cookies (_fbp, and _fbc if you came from an
        ad), sees your IP address, browser and the page address, and can match that to
        your Meta account. I use it to see which ads bring people here and to show ads to
        people who may want them. The pixel gets no name, email or form text from this site. What
        Meta is told about a sale is under "When you buy something".
      </p>
      <p className="mb-4">
        <strong className="text-foreground">When you follow a link to buy.</strong> The
        campaign tags you arrived with go along to the checkout, or to upnrunning.in, so I
        know which ad led to the sale. The ids that Meta or Google use for your click and
        your browser go along only while analytics is on. Until analytics is allowed, those
        tags and ids are held only in the open page and are not stored in your browser.
      </p>
      <p className="mb-4">
        <strong className="text-foreground">Your choice.</strong> In the EU, the EEA, the
        UK and Switzerland none of this starts until you press Accept. Everywhere else it
        is on until you press Decline. The one exception is a small count on the workbook
        page: page seen, form seen, sent. It uses the same kind of tab-only id, and it
        stops on Decline too.
      </p>
      <button
        type="button"
        data-no-track
        onClick={askAgain}
        className="text-foreground underline decoration-primary decoration-2 underline-offset-4"
      >
        Change my choice
      </button>
    </Section>

    <Section title="When you buy something">
      {!PAYMENT_OPEN && <p className="mb-4">Payment is not open yet. This is what happens with your details once it is.</p>}
      <p className="mb-4">
        <strong className="text-foreground">Paying.</strong> Razorpay runs the payment. Your card, UPI or bank details go
        to Razorpay and never reach me. Razorpay uses them under{" "}
        <a href="https://razorpay.com/privacy/" className="text-foreground underline decoration-primary decoration-2 underline-offset-4">its own privacy policy</a>.
      </p>
      <p className="mb-3">
        <strong className="text-foreground">Your order.</strong> I receive and keep:
      </p>
      <ul className="list-disc pl-5 space-y-2 mb-4">
        <li>The email address and phone number you give at payment, and your name if you give it.</li>
        <li>What you bought, the amount, the currency, the time and the payment id, and any refund.</li>
        <li>Your country, which decides the currency and the tax, and the IP address and browser you paid from.</li>
        <li>The campaign tags you arrived with, so I know which ad or video led to the sale.</li>
        <li>For a call, the time you picked. The booking runs on Socioverse, which I built and run.</li>
      </ul>
      <p className="mb-4">
        I use this to send your files or booking link, answer you, make refunds, issue invoices and keep my accounts. Orders
        sit in my own customer system, on Supabase, and call bookings sit in Socioverse. My accountant sees the invoices. Paying does not put you on the
        newsletter.
        {productForSale("business-pack").checkoutUrl && " To lower the price of the pack for you, I look up what was already bought with your email address."}
      </p>
      <p className="mb-3">
        <strong className="text-foreground">Emails after you buy.</strong> I may send you a few. Which ones depends on what you bought:
      </p>
      <ul className="list-disc pl-5 space-y-2 mb-4">
        <li>{productForSale("business-pack").checkoutUrl ? "One of the five products: up to four over about ten days. One on getting started, one about The All-in-One Business Pack, one about the First Job Call and one about SIGHT." : "A single product: up to three over about ten days. One on getting started, one about the First Job Call and one about SIGHT."}</li>
        {productForSale("business-pack").checkoutUrl && <li>The pack: up to three over about ten days. One on getting started, one about the First Job Call and one about SIGHT.</li>}
        <li>What Is Wrong With My Ads?: the same, but about the First Ads Call instead of the First Job Call.</li>
        <li>The First Job Call or the First Ads Call: one about SIGHT, the day after your call.</li>
      </ul>
      <p className="mb-4">
        {productForSale("business-pack").checkoutUrl && "If you buy the pack after a single product, the pack's emails take over. Then it can be five in total, and later than ten days after your first purchase. "}
        An offer that is not on sale is left out.
      </p>
      <p className="mb-4">
        Each email has a link that stops them. They also stop if you are refunded for anything you bought here, book the free SIGHT call or
        reply. To know when to stop, I check my own mailbox and bookings. I also look up what else was bought with your email address, or is
        filed under you in my customer system, to leave out what you already have. The links to the calls and SIGHT in the emails,
        and to SIGHT on the order page of the pack or the call, carry a code for your order, not your name or email.
      </p>
      <p className="mb-4">
        <strong className="text-foreground">Meta.</strong> If analytics is on for you, Meta is also told that a sale
        happened: the product, the amount, the ids it already keeps in your browser, your IP address and browser, and your
        email address in scrambled (hashed) form. If analytics is off, Meta is not told.
      </p>
      <p>
        <strong className="text-foreground">How long.</strong> Invoices and payment records stay for as long as Indian tax
        law requires, even if you ask me to delete the rest. For anything about an order, write to <SellerEmail />.
      </p>
    </Section>

    <Section title="When you ask for my emails, or to hear when something opens">
      <p className="mb-4">
        <strong className="text-foreground">The free One Chat folder.</strong> You leave your email and get the starter folder
        on the page straight away. I record your email, the consent wording, time, IP address, browser and the page you came
        from. Your address is stored in Socioverse with your choice about marketing. Getting the folder does not start
        the emails sent after a purchase. The separate box for my newsletter starts unticked.
      </p>
      <p className="mb-4">
        <strong className="text-foreground">The newsletter box.</strong> I record your email, the words that were under the
        box, the time, your IP address and browser, and the page you came from. That is the record of what you agreed to.
      </p>
      <p>
        <strong className="text-foreground">"Tell me when it opens".</strong> I keep your email and which product you asked
        about, and use them for that one message. It does not put you on the newsletter.
      </p>
    </Section>

    <Section title="When you use the contact form">
      <p>
        Your name, email and message are stored so I can reply. That is all they are
        used for.
      </p>
    </Section>

    <Section title="Where it lives">
      <p>
        The site is hosted on Cloudflare, which also forwards email sent to addresses at sightofanshul.com. The workbook consent records sit in Supabase and
        the email address you gave for it sits in Socioverse - all three under my own account, and
        Socioverse is a product I built. Nobody else has access to those records, and
        none of them are sold, rented or shared. Who sees order details is under "When you buy something". What the Meta pixel collects goes to Meta
        and is held by Meta. Payments are handled and recorded by Razorpay.
        {[...Object.values(FILMS), ...Object.values(BUYER_FILMS)].some(Boolean) && " The films about my products and SIGHT come from Bunny, a video host. When you press Watch, it sees your IP address and browser."}
      </p>
    </Section>

    <Section title="Asking for your data back, or gone">
      <p>
        Email{" "}
        <a href={`mailto:${SITE.email}`} className="text-foreground underline decoration-primary decoration-2 underline-offset-4">
          {SITE.email}
        </a>{" "}
        and say what you want - a copy of what I hold, a correction, or deletion. I
        will do it and confirm when it is done.
      </p>
      <div className="mt-4"><SellerDetails /></div>
    </Section>
  </PolicyPage>
);

export default Privacy;

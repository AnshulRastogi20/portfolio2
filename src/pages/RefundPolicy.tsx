import { PageLink, PolicyPage, PolicySection, SellerDetails, SellerEmail } from "@/components/PolicyPage";
import { CALL_WORKING, DOWNLOAD_REFUND } from "@/lib/saleTerms";

const RefundPolicy = () => (
  <PolicyPage name="Refunds and cancellation" title={<>Refunds and <br /><span className="text-gradient">cancellation.</span></>}>
    <PolicySection title="The four downloads">
      <p className="text-foreground">{DOWNLOAD_REFUND}</p>
      <p>
        You don't have to give a reason. After the refund your download link stops working, and you must stop using the
        files and delete them.
      </p>
      <p>
        This covers Run Your Company From One Chat, Build an AI Product Strangers Pay For, The Reel Factory and Comment to
        Customer.
      </p>
    </PolicySection>

    <PolicySection title="The live setup call">
      <p>You get a full refund if:</p>
      <ul className="list-disc pl-5 space-y-2">
        <li>your setup isn't working by the end of the call, or by the end of the free follow-up call, or</li>
        <li>you cancel at least 24 hours before the call.</li>
      </ul>
      <p>There is no refund if you don't turn up.</p>
      <p>"Working" means both of these are true on your own computer:</p>
      <ol className="list-decimal pl-5 space-y-2">
        {CALL_WORKING.map((line) => <li key={line}>{line}</li>)}
      </ol>
      <p>If we don't get there on the call, the follow-up call to finish it is free.</p>
      <p>
        The call includes Run Your Company From One Chat. If the call is refunded, your access to that ends too.
      </p>
    </PolicySection>

    <PolicySection title="How to ask, or cancel a call">
      <p>
        Email <SellerEmail /> from the address you paid with. Say which product it was, and add the payment id from your
        Razorpay receipt if you have it. The time you send the email is the time that counts.
      </p>
    </PolicySection>

    <PolicySection title="How the money comes back">
      <p>
        The full amount goes back through Razorpay to the card, UPI account or bank you paid from. Once I have issued it,
        it usually arrives in 5 to 7 working days. Your bank decides the exact day.
      </p>
    </PolicySection>

    <PolicySection title="Something wrong with what you got?">
      <p>
        If a file is broken or never arrived, tell me and I will fix it or send it again. See{" "}
        <PageLink to="/delivery">delivery</PageLink>. Nothing on this page limits a refund right the law gives you.
      </p>
      <SellerDetails />
    </PolicySection>
  </PolicyPage>
);

export default RefundPolicy;

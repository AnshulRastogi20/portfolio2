import { PageLink, PolicyPage, PolicySection, SellerDetails, SellerEmail } from "@/components/PolicyPage";
import { productForSale } from "@/lib/productsForSale";
import { ADD_ON_REFUND, ADS_CALL_DONE, ADS_CALL_REFUND_IF, CALL_NO_REFUND, CALL_REFUND_IF, CALL_WORKING, DOWNLOAD_REFUND, UPGRADE_REFUND } from "@/lib/saleTerms";

const RefundPolicy = () => (
  <PolicyPage name="Refunds and cancellation" title={<>Refunds and cancellation.</>}>
    <PolicySection title="The downloads">
      <p className="text-foreground">{DOWNLOAD_REFUND}</p>
      <p>
        You don't have to give a reason. After the refund your download link stops working, and you must stop using the
        files and delete them.
      </p>
      <p>
        This covers Build an AI Product Strangers Pay For, The Reel Factory, Comment to
        Customer, Zero to 50 Clicks a Day, What Is Wrong With My Ads? and The All-in-One Business Pack. The pack is one purchase, so it is refunded as a whole.
      </p>
      <p>{ADD_ON_REFUND} The 24 hours are the same for both, and count from that one payment.</p>
      {productForSale("business-pack").checkoutUrl && (
        <p>If you bought the pack later, at a lower price because you already owned some of the products, its 24 hours count from that payment. {UPGRADE_REFUND}</p>
      )}
    </PolicySection>

    <PolicySection title="The First Job Call">
      <p>You get a full refund in either of these cases:</p>
      <ul className="list-disc pl-5 space-y-2">
        {CALL_REFUND_IF.map((line) => <li key={line}>{line}</li>)}
      </ul>
      <p>{CALL_NO_REFUND}</p>
      <p>"Working" means both of these are true on your own computer:</p>
      <ol className="list-decimal pl-5 space-y-2">
        {CALL_WORKING.map((line) => <li key={line}>{line}</li>)}
      </ol>
      <p>If we don't get there on the call, the follow-up call to finish it is free.</p>
      <p>
        The call includes the One Chat folder, which is free for everyone. If the call is refunded, your order page closes, and the call
        no longer counts towards the price of SIGHT.
      </p>
    </PolicySection>

    <PolicySection title="The First Ads Call">
      <p>You get a full refund in either of these cases:</p>
      <ul className="list-disc pl-5 space-y-2">
        {ADS_CALL_REFUND_IF.map((line) => <li key={line}>{line}</li>)}
      </ul>
      <p>{CALL_NO_REFUND}</p>
      <p>We are done when one of these is true:</p>
      <ul className="list-disc pl-5 space-y-2">
        {ADS_CALL_DONE.map((line) => <li key={line}>{line}</li>)}
      </ul>
      <p>If we don't get there on the call, the follow-up call to finish it is free.</p>
      <p>
        The kit What Is Wrong With My Ads? is not part of this call. It is its own purchase, with its own 24 hours. If the call is refunded,
        the kit stays yours, and the call no longer counts towards the price of SIGHT.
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
        The full amount, or the full price of the added product, goes back through Razorpay to the card, UPI account or bank you paid from. Once I have issued it,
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

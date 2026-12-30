import { PageLink, PolicyPage, PolicySection, SellerEmail, SellerPhone } from "@/components/PolicyPage";
import { PAYMENT_OPEN } from "@/lib/productsForSale";

const Delivery = () => (
  <PolicyPage name="Delivery" title={<>Nothing is posted. It is all digital.</>}>
    <PolicySection title="Shipping">
      <p>
        There is no shipping, no courier and no delivery charge, because nothing sold here is physical. You get files to
        download, or a call by video.
        {!PAYMENT_OPEN && " Payment is not open yet. This is what happens once it is."}
      </p>
    </PolicySection>

    <PolicySection title="How the files arrive">
      <ul className="list-disc pl-5 space-y-2">
        <li>As soon as your payment goes through, the page shows your download.</li>
        <li>The same link is sent to the email address you paid with.</li>
        <li>The link is yours and works again if you need the files later. It stops working if you are refunded.</li>
      </ul>
      <p>The files are PDFs and zip folders. A zip folder is easiest to open on a computer.</p>
    </PolicySection>

    <PolicySection title="How a call is booked">
      <p>
        After you pay you get a link to pick a one-hour slot from the times that are open. I take a few calls a week, one
        buyer at a time. The call is by video. The files that come with the First Job Call are delivered like any other download. The First Ads Call
        comes with no files: we use the kit you already have.
      </p>
      <p>
        To cancel, write to <SellerEmail />. The <PageLink to="/refund-policy">refund page</PageLink> says when you get your money back.
      </p>
    </PolicySection>

    <PolicySection title="If nothing arrives">
      <p>
        Check your spam folder first. Then email <SellerEmail /> or call <SellerPhone /> with the payment id from your
        Razorpay receipt, or the email address you paid with. I will find the payment and send you the files or the booking link.
      </p>
      <p>If money left your account but the payment failed, tell me the same way and I will check it with Razorpay.</p>
    </PolicySection>
  </PolicyPage>
);

export default Delivery;

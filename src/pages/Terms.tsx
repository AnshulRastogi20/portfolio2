import { PageLink, PolicyPage, PolicySection, SellerDetails, SellerEmail } from "@/components/PolicyPage";
import { ADS_CALL_REFUND, CALL_CREDIT, CALL_CREDIT_REFUNDED, CALL_REFUND, DOWNLOAD_REFUND } from "@/lib/saleTerms";
import { SELLER } from "@/lib/seller";

const Terms = () => (
  <PolicyPage name="Terms" title={<>What you buy, and on what terms.</>}>
    <PolicySection title="Who you are buying from">
      <p>
        Sight of Anshul is my personal site. Anything you buy on it is sold by me, through my business {SELLER.tradeName}.
        By paying, you agree to the terms on this page.
      </p>
      <SellerDetails />
    </PolicySection>

    <PolicySection title="What is sold here">
      <p>
        Digital products that you download, and two live calls. They are listed with their prices on the{" "}
        <PageLink to="/products">products page</PageLink>, except the First Ads Call, which has <PageLink to="/ads-call">its own page</PageLink>.
        Nothing physical is sold or posted.
      </p>
      <p>
        These terms and the <PageLink to="/refund-policy">refund policy</PageLink> cover everything on the products page, and the First Ads Call,
        wherever the payment or booking step opens. Other things you find through links here, such as a Socioverse plan, a
        session on sightofai.space or SIGHT on upnrunning.in, are covered by the terms on those sites.
      </p>
    </PolicySection>

    <PolicySection title="Price and payment">
      <p>
        Each price is a one-time payment. There is no subscription and nothing renews. Buyers in India pay in rupees, and
        that price includes GST. Buyers elsewhere pay in US dollars, and your bank may add its own conversion fee.
      </p>
      <p>Payments are handled by Razorpay. I never see your card number.</p>
    </PolicySection>

    <PolicySection title="What you may do with the files">
      <ul className="list-disc pl-5 space-y-2">
        <li>Use them yourself, and inside your own business.</li>
        <li>Change them to suit you. What you make with them is yours.</li>
        <li>Please don't resell them, share them or publish them, whole or in part, changed or not.</li>
      </ul>
      <p>The files themselves stay my work. Paying gives you the right to use them, not to sell them.</p>
    </PolicySection>

    <PolicySection title="What you need, and pay for, yourself">
      <p>
        The products work with AI tools made by other companies. The free One Chat folder and the First Job Call
        need a paid Claude plan, which you buy from Anthropic. That cost, and the cost of any other tool you choose to use,
        is not part of the price here. Those companies set their own prices and rules and can change them.
      </p>
    </PolicySection>

    <PolicySection title="No promise of results">
      <p>
        I show what I did and what happened. I do not promise you income, sales, followers, saved hours or any other
        result. That depends on your business and your work. AI also makes mistakes, so read what it writes before you send
        it or rely on it.
      </p>
    </PolicySection>

    <PolicySection title="The First Job Call">
      <p>
        One buyer, one hour, by video. You share your screen and do the clicking, and I guide you, until one job works in your own
        Claude. The call includes the free
        One Chat folder. You need a Mac or Windows computer you can add apps to, and a paid Claude plan already active.
      </p>
      <p>{CALL_REFUND} The <PageLink to="/refund-policy">refund page</PageLink> says what "working" means.</p>
      <p>{CALL_CREDIT} {CALL_CREDIT_REFUNDED}</p>
    </PolicySection>

    <PolicySection title="The First Ads Call">
      <p>
        One buyer, one hour, by video. You share your screen and do all the clicking, and I guide you through your first check with the kit
        What Is Wrong With My Ads? The kit is not included, and you need it for the call. You also need your own order list, Ads Manager
        and a Claude account. I never ask for a password or for access to your ad account.
      </p>
      <p>{ADS_CALL_REFUND}</p>
      <p>{CALL_CREDIT} {CALL_CREDIT_REFUNDED}</p>
    </PolicySection>

    <PolicySection title="Refunds">
      <p>
        <strong className="text-foreground">Every download, the pack included:</strong> {DOWNLOAD_REFUND} The download link then stops
        working, and you must stop using the files and delete them.
      </p>
      <p>The full policy is on the <PageLink to="/refund-policy">refund page</PageLink>. Nothing here limits a refund right the law gives you.</p>
    </PolicySection>

    <PolicySection title="Law">
      <p>These terms follow the laws of India. If the consumer law where you live gives you rights that cannot be signed away, you still have them.</p>
    </PolicySection>

    <PolicySection title="Changes and questions">
      <p>
        If I change these terms, the date at the top changes too. For anything
        unclear, write to <SellerEmail />.
      </p>
    </PolicySection>
  </PolicyPage>
);

export default Terms;

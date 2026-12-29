import { googleAdsId, googleAnalyticsId } from "@/lib/google-tags";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy",
  description: "How True Corner Home uses order, contact, and email signup information.",
  path: "/privacy",
});

export default function PrivacyPage() {
  const adsEnabled = googleAdsId() !== "";
  const analyticsEnabled = googleAnalyticsId() !== "";
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Privacy</h1>
      <div className="mt-6 space-y-4 leading-7">
        <p>
          True Corner Home collects the information needed to fill an order, answer a message, or save an email signup:
          name, email, shipping address, optional phone number, and the items you buy.
        </p>
        <p>
          Cart contents stay in your browser until checkout. Orders and contact messages are stored so the shop owner
          can fulfill them and reply.
        </p>
        <p>
          If you sign up for marketing email, True Corner Home stores your email address and uses Resend to send
          marketing messages. You can unsubscribe with the link in any marketing email.
        </p>
        <p>
          Card payments are processed by Stripe. True Corner Home never stores card numbers.
        </p>
        {adsEnabled || analyticsEnabled ? (
          <p>
            {adsEnabled
              ? "When Google advertising is enabled, Google may set advertising cookies to measure visits and purchases that come from ads."
              : null}
            {adsEnabled && analyticsEnabled ? " " : null}
            {analyticsEnabled
              ? "When Google Analytics is enabled, Google may set analytics cookies to measure how the shop is used."
              : null}
          </p>
        ) : null}
        <p>
          The shop does not sell customer information. Order details are visible only to the shop owner after sign-in.
        </p>
        <p>
          To ask about an order or request a correction, use the contact page and include the email used at checkout.
        </p>
      </div>
    </div>
  );
}

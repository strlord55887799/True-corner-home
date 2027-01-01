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
        <p>Cart contents stay in your browser until checkout. Orders and contact messages are stored so we can fill them and reply.</p>
        <p>
          If you sign up for marketing email, True Corner Home stores your email address and uses Resend to send
          marketing messages. You can unsubscribe with the link in any marketing email.
        </p>
        <p>Card payments are processed by Stripe. True Corner Home never stores card numbers.</p>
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
        {/^\d+$/.test((process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "").trim()) ? (
          <p>
            When Meta advertising is enabled, True Corner Home uses the Meta advertising pixel, and Meta may set
            advertising cookies on your browser. We share information about pages visited, products viewed, items
            added to the cart, checkouts started, and completed purchases with Meta to measure our ads and show
            relevant ads on Facebook and Instagram, including ads to people who have visited our shop. You can manage
            ad preferences in your Facebook or Instagram account settings and block cookies in your browser. Learn
            more in{" "}
            <a href="https://www.facebook.com/privacy/policy/" className="underline" target="_blank" rel="noreferrer">
              Meta&apos;s privacy policy
            </a>
            .
          </p>
        ) : null}
        <p>
          If you submit a product review, we store your order ID, the email used at checkout, the display name you choose,
          your rating, review text, optional title, and an optional photo. We use the order ID and email only to confirm
          that the review comes from a paid order for that item. Reviews stay hidden until we approve them. If approved,
          the display name, rating, review text, title, and photo may be shown publicly on the product or bundle page.
          Your email and order ID are not shown publicly. Photos are resized and stored without location or other photo
          metadata. Pending or rejected photos are not public. We keep review submissions until you ask us to delete them,
          or until they are no longer needed to operate the reviews. To ask us to change or delete a review or photo,
          use the contact page.
        </p>
        <p>True Corner Home does not sell customer information.</p>
        <p>To ask about an order or request a correction, use the contact page and include the email used at checkout.</p>
      </div>
    </div>
  );
}

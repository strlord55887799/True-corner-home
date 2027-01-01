import Link from "next/link";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Terms of Service | True Corner Home",
  description: "Terms of Service for using True Corner Home and placing an order.",
  path: "/terms",
  absoluteTitle: true,
});

const link = "text-forest underline";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Terms of Service</h1>
      <div className="mt-6 space-y-4 leading-7 [&_h2]:pt-4 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:text-forest">
        <p>
          These terms apply to your use of truecornerhome.com and your purchases from True Corner Home. By using the site
          or placing an order, you agree to these terms and to our <Link href="/shipping" className={link}>Shipping Policy</Link>,{" "}
          <Link href="/returns" className={link}>Returns Policy</Link>, and <Link href="/privacy" className={link}>Privacy Policy</Link>.
        </p>

        <h2>Orders and payment</h2>
        <p>
          You must be at least 18 years old, or have permission from a parent or guardian, to place an order. Prices are
          in US dollars. Payments are processed by Stripe. True Corner Home never stores card numbers.
        </p>
        <p>We do not accept bulk or wholesale orders. Each item is limited to 20 per order.</p>

        <h2>Discount codes</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>WELCOME10</strong> gives 10% off your first order, once per customer email address. Some low-margin
            items are excluded.
          </li>
          <li>
            <strong>JAN10</strong> gives 10% off eligible items through January 31, 2027 (11:59 PM Central Time).
          </li>
        </ul>
        <p>
          Codes never stack. Use one code per order. Neither code applies to bundles or sale-priced items, and some
          other items are excluded from both codes. A code applies to merchandise prices, not to shipping.
        </p>

        <h2>Shipping</h2>
        <p>
          We ship within the United States. Orders are typically delivered in 3–7 business days, unless the product page
          lists a different delivery estimate. Items with different delivery times may arrive separately.
        </p>
        <p>
          Free shipping on orders of $45.00 or more. Orders under $45.00 ship for $5.99. The free-shipping threshold uses
          the subtotal after any discount.
        </p>

        <h2>Returns and refunds</h2>
        <p>
          Unused items in original condition can be returned within 30 days of delivery. Contact True Corner Home first.
          We will send the return address after you contact us.
        </p>
        <p>
          You pay return shipping for change-of-mind returns. If the item was damaged or the wrong product was sent, we
          replace or refund it, and you do not pay return shipping.
        </p>
        <p>
          If something arrives damaged or incorrect, contact us within 7 days with your order number and a photo. We will
          replace the item or refund it.
        </p>
        <p>Refunds go back to the original payment method after the return is received.</p>

        <h2>Products and privacy</h2>
        <p>
          Product colors and details may vary slightly from photos. Use products safely and follow their instructions and
          warnings. Our <Link href="/privacy" className={link}>Privacy Policy</Link> explains how we handle your information.
        </p>

        <h2>Use of the site</h2>
        <p>
          Do not misuse the site, interfere with its operation, or attempt to access it without authorization. The site&apos;s
          text, design, and branding belong to True Corner Home or its licensors and may not be copied for commercial use
          without permission.
        </p>

        <h2>Disclaimers and liability</h2>
        <p>
          To the extent permitted by law, the site is provided as available, and True Corner Home is not liable for
          indirect or consequential losses arising from use of the site or products. Nothing in these terms excludes
          warranties or consumer rights that cannot be excluded by law.
        </p>

        <h2>Changes and contact</h2>
        <p>We may update these terms by posting a new version here. Changes do not affect orders already placed.</p>
        <p>
          Questions? Email <a href="mailto:support@truecornerhome.com" className={link}>support@truecornerhome.com</a>, call{" "}
          <a href="tel:+12193653718" className={link}>(219) 365-3718</a>, or use our{" "}
          <Link href="/contact" className={link}>contact page</Link>. We do not have a public mailing address.
        </p>
      </div>
    </div>
  );
}

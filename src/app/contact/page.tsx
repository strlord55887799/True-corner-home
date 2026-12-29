import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";

import { pageMetadata, supportEmail } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Contact True Corner Home about an order or a product.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Contact True Corner Home</h1>
      <p className="mt-3 text-muted">
        Need help with a product or an order? Send a message below or email{" "}
        <a href={`mailto:${supportEmail()}`} className="text-forest underline">
          {supportEmail()}
        </a>
        . Include your order number if you are asking about an existing purchase. For a damaged or incorrect item, contact
        us within 7 days. Send return requests before you mail anything back.
      </p>
      <p className="mt-3 text-muted">
        New here? Read our{" "}
        <Link href="/shipping" className="text-forest underline">
          Shipping Policy
        </Link>{" "}
        and{" "}
        <Link href="/returns" className="text-forest underline">
          Returns Policy
        </Link>
        .
      </p>
      <ContactForm />
    </div>
  );
}

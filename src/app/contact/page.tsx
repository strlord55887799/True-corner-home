import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";

import { pageMetadata } from "@/lib/site";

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
        Need help with a product or an order? Send us a message below. Include your order number if you&apos;re asking
        about an existing purchase. For a damaged or incorrect item, contact us within 7 days and mention the damage in
        your message. Return requests should be sent before you mail anything back.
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

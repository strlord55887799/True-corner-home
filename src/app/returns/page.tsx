import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "30-Day Returns | True Corner Home",
  description:
    "Return unused items in original condition within 30 days of delivery. Contact True Corner Home if your order arrives damaged or incorrect.",
  path: "/returns",
  absoluteTitle: true,
});

export default function ReturnsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Returns and damaged items</h1>
      <div className="mt-6 space-y-4 leading-7">
        <p>
          Send back unused items in original condition within 30 days of delivery. Contact True Corner Home first to get
          return instructions and match your package to your order.
        </p>
        <p>We&apos;ll send you the return address after you contact us.</p>
        <p>
          Buyer pays return shipping for change-of-mind returns. Damaged or incorrect items are replaced or refunded, and
          you don&apos;t pay return shipping.
        </p>
        <p>
          If something arrives damaged or incorrect, contact the shop within 7 days with your order number and a photo.
          The shop will replace the item or refund it.
        </p>
        <p>Refunds go back to the original payment method after the return is received.</p>
      </div>
    </div>
  );
}

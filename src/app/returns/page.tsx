import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Returns",
  description: "Return unused True Corner Home items within 30 days of delivery.",
  path: "/returns",
});

export default function ReturnsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Returns</h1>
      <div className="mt-6 space-y-4 leading-7">
        <p>
          Unused items in original condition can be returned within 30 days of delivery. Buyer pays return shipping
          unless the item was damaged or the wrong product was sent.
        </p>
        <p>
          Address returns to True Corner Home Returns. Contact the shop before sending a return so the package can be
          matched to your order.
        </p>
        <p>
          If something arrives damaged or incorrect, contact the shop within 7 days with your order number and a photo.
          The shop will replace the item or refund it.
        </p>
        <p>
          Refunds go back to the original payment method after the return is received. Questions can be sent from the
          contact page.
        </p>
      </div>
    </div>
  );
}

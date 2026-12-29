import { money, store } from "@/lib/catalog";

import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Shipping",
  description: "Shipping rates and delivery timing for True Corner Home orders in the United States.",
  path: "/shipping",
});

export default function ShippingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Shipping & returns</h1>
      <div className="mt-6 space-y-4 leading-7">
        <p>
          Orders ship from the {store.location} area. Most in-stock orders leave within 1 to 3 business days.
          Delivery in the continental United States usually takes 3 to 7 business days after that.
        </p>
        <p>
          Free shipping on orders of {money(store.freeShippingOver)} or more. Orders under{" "}
          {money(store.freeShippingOver)} ship for {money(store.shippingFlatRate)}. The free-shipping threshold uses the
          subtotal after any discount.
        </p>
        <p>
          If something arrives damaged or incorrect, contact the shop within 7 days with your order number and a photo.
          The shop will replace the item or refund it.
        </p>
        <p>
          Unused items in original condition can be returned within 30 days of delivery. Buyer pays return shipping
          unless the item was damaged or the wrong product was sent. Refunds go back to the original payment method
          after the return is received.
        </p>
        <p className="text-sm text-muted">
          Timing, rates, and the return window may be updated as the shop settles in.
        </p>
      </div>
    </div>
  );
}

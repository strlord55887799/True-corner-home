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
      <h1 className="font-serif text-4xl text-forest">Shipping</h1>
      <div className="mt-6 space-y-4 leading-7">
        <p>Orders are typically delivered in 3–7 business days, unless the product page lists a different delivery estimate. Items with different delivery times may arrive separately.</p>
        <p>
          Free shipping on orders of {money(store.freeShippingOver)} or more. Orders under{" "}
          {money(store.freeShippingOver)} ship for {money(store.shippingFlatRate)}. The free-shipping threshold uses the
          subtotal after any discount.
        </p>
        <p>
          If something arrives damaged or incorrect, contact us within 7 days with your order number and a photo. We will
          replace the item or refund it.
        </p>
        <p>
          Unused items in original condition can be returned within 30 days of delivery. You pay return shipping unless
          the item was damaged or the wrong product was sent. We will send the return address after you contact us.
          Refunds go back to the original payment method after the return is received.
        </p>
        <p>Questions about shipping or a return? Contact True Corner Home before you order or send an item back.</p>
      </div>
    </div>
  );
}

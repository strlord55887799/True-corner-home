import { money, store } from "@/lib/catalog";

export const metadata = { title: "Shipping & returns" };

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
          Shipping is {money(store.shippingFlatRate)} on orders under {money(store.freeShippingOver)}. Orders of{" "}
          {money(store.freeShippingOver)} or more ship free.
        </p>
        <p>
          If something arrives damaged or incorrect, contact the shop within 7 days with your order number and a photo.
          Dan will replace the item or refund it.
        </p>
        <p>
          Unused items in original condition can be returned within 30 days of delivery. Buyer pays return shipping
          unless the item was damaged or the wrong product was sent. Refunds go back to the original payment method
          after the return is received.
        </p>
        <p className="text-sm text-muted">
          This is starter policy copy. Dan can update the timing, rates, and return window as the shop settles in.
        </p>
      </div>
    </div>
  );
}

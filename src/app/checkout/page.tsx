import { CheckoutForm } from "@/components/CheckoutForm";
import { CHECKOUT_UNAVAILABLE, paymentsMode } from "@/lib/payments";

export const metadata = { title: "Checkout" };
export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  const payments = paymentsMode();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Checkout</h1>
      {payments === "unavailable" ? (
        <p className="mt-6 rounded-2xl border border-line bg-paper p-6">{CHECKOUT_UNAVAILABLE}</p>
      ) : (
        <CheckoutForm payments={payments} />
      )}
    </div>
  );
}

import { CheckoutForm } from "@/components/CheckoutForm";
import { paymentsMode } from "@/lib/payments";

export const metadata = { title: "Checkout" };
export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Checkout</h1>
      <CheckoutForm payments={paymentsMode()} />
    </div>
  );
}

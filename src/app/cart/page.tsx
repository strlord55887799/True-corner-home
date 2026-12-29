import { CartView } from "@/components/CartView";
import { MetaCartParams } from "@/components/MetaCartParams";

export const metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Cart</h1>
      <MetaCartParams />
      <CartView />
    </div>
  );
}

import { ShopBrowser } from "@/components/ShopBrowser";

export const metadata = {
  title: "Shop",
};

export default function ShopPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Shop</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Tools, a mop and broom organizer, and felt pads. Filter by category or search for what you need.
      </p>
      <ShopBrowser />
    </div>
  );
}

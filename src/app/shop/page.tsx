import { ShopBrowser } from "@/components/ShopBrowser";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Shop",
  description: "Shop tools, cleaning supplies, kitchen storage, and household basics from True Corner Home.",
  path: "/shop",
});

export default function ShopPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Shop</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Tools, cleaning supplies, storage, and bundles. Filter by category or search for what you need.
      </p>
      <ShopBrowser />
    </div>
  );
}

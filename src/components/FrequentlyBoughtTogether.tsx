import Link from "next/link";
import { AddToCartButton } from "@/components/AddToCartButton";
import { ProductPhoto } from "@/components/ProductPhoto";
import { bundleSavingsText, money, type Bundle, type Product } from "@/lib/catalog";

export function FrequentlyBoughtTogether({ bundle, items }: { bundle: Bundle; items: Product[] }) {
  if (items.length === 0) return null;

  return (
    <section className="mt-12">
      <h2 className="font-serif text-3xl text-forest">Frequently bought together</h2>
      <p className="mt-2 text-sm text-muted">These pieces are sold together in the {bundle.name} bundle.</p>
      <div className="mt-5 grid gap-3">
        {items.map((item) => (
          <article key={item.id} className="flex min-w-0 gap-3 overflow-hidden rounded-2xl border border-line bg-paper p-3">
            <Link
              href={`/product/${item.id}`}
              className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-cream"
            >
              <ProductPhoto src={item.image} alt={item.name} sizes="96px" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <h3 className="font-serif text-lg leading-tight">
                <Link href={`/product/${item.id}`} className="inline-flex min-h-11 items-center">
                  {item.name}
                </Link>
              </h3>
              <p className="text-sm font-medium">{money(item.price)}</p>
              <div className="mt-auto">
                <AddToCartButton id={item.id} inStock={item.inStock} />
              </div>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-4 text-sm">
        <Link href={`/bundle/${bundle.id}`} className="inline-flex min-h-11 items-center text-forest underline">
          {bundle.name} · {money(bundle.price)}
        </Link>
        <span className="mt-1 block text-muted">{bundleSavingsText(bundle)}</span>
      </p>
    </section>
  );
}

import Link from "next/link";
import { bundleCollageImages, bundleSavingsText, money, type Bundle, type Product } from "@/lib/catalog";
import { isTrending } from "@/lib/merch";
import { AddToCartButton } from "./AddToCartButton";
import { BundleCollage } from "./BundleCollage";
import { ProductPhoto } from "./ProductPhoto";

export function ProductCard({ item, priority = false }: { item: Product | Bundle; priority?: boolean }) {
  const href = "productIds" in item ? `/bundle/${item.id}` : `/product/${item.id}`;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper shadow-sm">
      <Link href={href} className="relative flex aspect-square items-center justify-center bg-cream">
        {"productIds" in item ? (
          <BundleCollage images={bundleCollageImages(item.productIds)} alt={item.name} />
        ) : (
          <ProductPhoto src={item.image} alt={item.name} priority={priority} sizes="(max-width: 640px) 50vw, 33vw" />
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-2 sm:gap-3 sm:p-4">
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-wide text-muted sm:text-xs">{item.category}</p>
            {"bestSeller" in item && item.bestSeller ? (
              <p className="mt-1 inline-block rounded-full bg-forest px-2 py-0.5 text-xs font-medium text-paper">Best Seller</p>
            ) : null}
            {!("productIds" in item) && isTrending(item.id) ? (
              <p className="mt-1 inline-block rounded-full bg-clay px-2 py-0.5 text-xs font-medium text-paper">Trending</p>
            ) : null}
            <h3 className="mt-1 font-serif text-sm leading-tight sm:text-xl">
              <Link href={href}>{item.name}</Link>
            </h3>
          </div>
          <p className="shrink-0 text-sm font-medium sm:text-base">{money(item.price)}</p>
        </div>
        {"productIds" in item ? (
          <p className="text-sm text-muted">
            {bundleSavingsText(item)}
          </p>
        ) : null}
        {item.placeholder ? (
          <p className="rounded-full bg-cream px-2 py-1 text-xs text-muted">Placeholder</p>
        ) : null}
        <p className="hidden line-clamp-3 text-sm text-muted sm:block">{item.description}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2">
          <AddToCartButton id={item.id} inStock={item.inStock} />
          <Link href={href} className="inline-flex min-h-11 items-center text-sm text-forest underline-offset-2 hover:underline">
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}

import Image from "next/image";
import Link from "next/link";
import { bundleSavingsText, getProduct, money, type Bundle, type Product } from "@/lib/catalog";
import { AddToCartButton } from "./AddToCartButton";
import { BundleCollage } from "./BundleCollage";

export function ProductCard({ item, priority = false }: { item: Product | Bundle; priority?: boolean }) {
  const href = "productIds" in item ? `/bundle/${item.id}` : `/product/${item.id}`;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper shadow-sm">
      <Link href={href} className="relative block aspect-square bg-cream">
        {"productIds" in item ? (
          <BundleCollage
            images={item.productIds.map((id) => getProduct(id)?.image).filter((image): image is string => Boolean(image))}
            alt={item.name}
          />
        ) : (
          <Image
            src={item.image}
            alt={item.name}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 50vw, 33vw"
            priority={priority}
            loading={priority ? "eager" : "lazy"}
          />
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-2 sm:gap-3 sm:p-4">
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-wide text-muted sm:text-xs">{item.category}</p>
            {"bestSeller" in item && item.bestSeller ? (
              <p className="mt-1 inline-block rounded-full bg-forest px-2 py-0.5 text-xs font-medium text-paper">Best Seller</p>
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
          <Link href={href} className="text-sm text-forest underline-offset-2 hover:underline">
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}

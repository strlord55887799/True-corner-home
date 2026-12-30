import Image from "next/image";
import Link from "next/link";
import { money, type Product } from "@/lib/catalog";
import { shortProductLine, showsProductPhoto } from "@/lib/looks";
import { AddToCartButton } from "./AddToCartButton";

export function LookProductCard({ product }: { product: Product }) {
  const href = `/product/${product.id}`;
  const showPhoto = showsProductPhoto(product.id);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper">
      {showPhoto ? (
        <Link href={href} className="relative block aspect-[4/3] bg-cream">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-contain"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        </Link>
      ) : null}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-lg leading-tight">
            <Link href={href}>{product.name}</Link>
          </h3>
          <p className="shrink-0 text-sm font-medium">{money(product.price)}</p>
        </div>
        {showPhoto ? null : <p className="text-sm text-muted">{shortProductLine(product.description)}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-1">
          <AddToCartButton id={product.id} inStock={product.inStock} />
          <Link href={href} className="text-sm text-forest underline-offset-2 hover:underline">
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}

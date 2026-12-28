import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/AddToCartButton";
import { getProduct, money, products } from "@/lib/catalog";

export function generateStaticParams() {
  return products.map((product) => ({ id: product.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProduct(id);
  return { title: product?.name ?? "Product" };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound();

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-2">
      <div className="relative aspect-square overflow-hidden rounded-3xl border border-line bg-paper">
        <Image src={product.image} alt={product.name} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
      </div>
      <div>
        <p className="text-sm uppercase tracking-wide text-muted">{product.category}</p>
        <h1 className="mt-2 font-serif text-4xl text-forest">{product.name}</h1>
        <p className="mt-3 text-2xl">{money(product.price)}</p>
        {product.placeholder ? (
          <p className="mt-3 inline-block rounded-full bg-paper px-3 py-1 text-sm text-muted">
            Placeholder item — Dan can edit this listing
          </p>
        ) : null}
        <p className="mt-4 text-muted">{product.description}</p>
        {product.details?.length ? (
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">
            {product.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        ) : null}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <AddToCartButton id={product.id} inStock={product.inStock} />
          <Link href="/cart" className="text-sm text-forest underline">
            View cart
          </Link>
        </div>
        <p className="mt-4 text-sm text-muted">{product.inStock ? "In stock" : "Currently out of stock"}</p>
      </div>
    </div>
  );
}

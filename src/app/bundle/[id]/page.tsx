import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/AddToCartButton";
import { TrustBadges } from "@/components/TrustBadges";
import { bundleItemTotal, bundles, getBundle, getProduct, money } from "@/lib/catalog";
import { pageMetadata } from "@/lib/site";

export function generateStaticParams() {
  return bundles.map((bundle) => ({ id: bundle.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const bundle = getBundle(id);
  if (!bundle) return { title: "Bundle" };
  return pageMetadata({
    title: bundle.name,
    description: bundle.description,
    path: `/bundle/${bundle.id}`,
    image: bundle.image,
  });
}

export default async function BundlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const bundle = getBundle(id);
  if (!bundle) notFound();
  const included = bundle.productIds.map((productId) => getProduct(productId)).filter(Boolean);
  const separateTotal = bundleItemTotal(bundle.productIds);
  const savings = Math.round((separateTotal - bundle.price) * 100) / 100;

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-2">
      <div className="relative aspect-square overflow-hidden rounded-3xl border border-line bg-paper">
        <Image src={bundle.image} alt={bundle.name} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" priority />
      </div>
      <div>
        <p className="text-sm uppercase tracking-wide text-muted">Bundle</p>
        <h1 className="mt-2 font-serif text-4xl text-forest">{bundle.name}</h1>
        <p className="mt-3 text-2xl">{money(bundle.price)}</p>
        <p className="mt-1 text-sm text-muted">
          Bought separately: {money(separateTotal)}. You save {money(savings)}.
        </p>
        <p className="mt-4 text-muted">{bundle.description}</p>
        <div className="mt-5">
          <p className="font-medium">Includes</p>
          <ul className="mt-2 space-y-2">
            {included.map((product) =>
              product ? (
                <li key={product.id}>
                  <Link href={`/product/${product.id}`} className="text-forest underline">
                    {product.name}
                  </Link>
                </li>
              ) : null,
            )}
          </ul>
        </div>
        <div className="mt-6">
          <AddToCartButton id={bundle.id} inStock={bundle.inStock} />
        </div>
        <TrustBadges />
      </div>
    </div>
  );
}

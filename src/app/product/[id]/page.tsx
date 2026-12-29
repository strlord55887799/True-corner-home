import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/AddToCartButton";
import { ProductCard } from "@/components/ProductCard";
import { TrustBadges } from "@/components/TrustBadges";
import { getProduct, money, products, relatedProducts } from "@/lib/catalog";
import { SITE_NAME, absoluteUrl, pageMetadata } from "@/lib/site";

export function generateStaticParams() {
  return products.map((product) => ({ id: product.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) return { title: "Product" };
  return pageMetadata({
    title: product.name,
    description: product.description,
    path: `/product/${product.id}`,
    image: product.image,
  });
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound();
  const related = relatedProducts(product);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: absoluteUrl(product.image),
    description: product.description,
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: product.price.toFixed(2),
      availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: absoluteUrl(`/product/${product.id}`),
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-line bg-paper">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
            priority
          />
        </div>
        <div>
          <p className="text-sm uppercase tracking-wide text-muted">{product.category}</p>
          {product.bestSeller ? (
            <p className="mt-2 inline-block rounded-full bg-forest px-3 py-1 text-xs font-medium text-paper">Best Seller</p>
          ) : null}
          <h1 className="mt-2 font-serif text-4xl text-forest">{product.name}</h1>
          <p className="mt-3 text-2xl">{money(product.price)}</p>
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
          <TrustBadges />
        </div>
      </div>
      {related.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-serif text-3xl text-forest">Customers also bought</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

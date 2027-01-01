import { ProductReviews } from "@/components/ProductReviews";
import { getReviewsSafe, reviewSchema } from "@/lib/reviews";
import { reviewProduct } from "@/lib/review-store";
import { serializeJsonLd } from "@/lib/review-types";
import Link from "next/link";
import { MetaViewContent } from "@/components/MetaPixel";
import { feedId } from "@/lib/feed-ids";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/AddToCartButton";
import { BundleCollage } from "@/components/BundleCollage";
import { TrustBadges } from "@/components/TrustBadges";
import { bundleCollageImages, bundleSavingsText, bundles, getBundle, getProduct, money } from "@/lib/catalog";
import { SITE_NAME, absoluteUrl, pageMetadata, siteUrl } from "@/lib/site";

export const revalidate = 3600;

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
  const included = [...new Set(bundle.productIds)].map((productId) => getProduct(productId)).filter(Boolean);
  const savingsLine = bundleSavingsText(bundle);
  const reviewItem = reviewProduct(bundle.id, "bundle")!;
  const reviewData = await getReviewsSafe(reviewItem.id);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: bundle.name,
    image: absoluteUrl(bundle.image),
    description: bundle.description,
    sku: bundle.id,
    ...reviewSchema(reviewData),
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: bundle.price.toFixed(2),
      availability: bundle.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: absoluteUrl(`/bundle/${bundle.id}`),
    },
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Shop", item: `${siteUrl()}/shop` },
      { "@type": "ListItem", position: 2, name: "Bundles", item: `${siteUrl()}/shop/bundles` },
      { "@type": "ListItem", position: 3, name: bundle.name, item: absoluteUrl(`/bundle/${bundle.id}`) },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
<MetaViewContent catalogId={bundle.id} id={feedId(bundle.id)} name={bundle.name} price={bundle.price} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
        <Link href="/shop" className="text-forest underline">
          Shop
        </Link>
        {" › "}
        <Link href="/shop/bundles" className="text-forest underline">
          Bundles
        </Link>
      </nav>
      <div className="grid gap-8 md:grid-cols-2">
      <div className="relative aspect-square overflow-hidden rounded-3xl border border-line bg-paper">
        <BundleCollage
          images={bundleCollageImages(bundle.productIds)}
          alt={bundle.name}
        />
      </div>
      <div>
        <p className="text-sm uppercase tracking-wide text-muted">Bundle</p>
        <h1 className="mt-2 font-serif text-4xl text-forest">{bundle.name}</h1>
        <p className="mt-3 text-2xl">{money(bundle.price)}</p>
        <p className="mt-1 text-sm text-muted">
          {savingsLine}
        </p>
        <p className="mt-4 text-muted">{bundle.description}</p>
        <div className="mt-5">
          <p className="font-medium">Includes</p>
          <ul className="mt-2 space-y-2">
            {included.map((product) =>
              product ? (
                <li key={product.id}>
                  <Link href={`/product/${product.id}`} className="text-forest underline">
                    {bundle.productIds.filter((id) => id === product.id).length > 1
                      ? bundle.productIds.filter((id) => id === product.id).length + " × " + product.name
                      : product.name}
                  </Link>
                </li>
              ) : null,
            )}
          </ul>
        </div>
        <div className="mt-6">
          <AddToCartButton id={bundle.id} inStock={bundle.inStock} />
        </div>
        <p className="mt-3 text-sm text-muted">Bundle price already includes savings. Discount codes do not apply to bundles.</p>
        <TrustBadges />
      </div>
      </div>
      <ProductReviews product={reviewItem} data={reviewData} />
    </div>
  );
}

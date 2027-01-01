import { ProductReviews } from "@/components/ProductReviews";
import { getReviewsSafe, reviewSchema } from "@/lib/reviews";
import { reviewProduct } from "@/lib/review-store";
import { serializeJsonLd } from "@/lib/review-types";
import Link from "next/link";
import { MetaViewContent } from "@/components/MetaPixel";
import { feedId } from "@/lib/feed-ids";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/AddToCartButton";
import { FrequentlyBoughtTogether } from "@/components/FrequentlyBoughtTogether";
import { ProductPhoto } from "@/components/ProductPhoto";
import { ProductCard } from "@/components/ProductCard";
import { StickyAddToCart } from "@/components/StickyAddToCart";
import { TrustBadges } from "@/components/TrustBadges";
import { bundleSavingsText, bundlesForProduct, frequentlyBoughtTogether, getProduct, money, products, relatedProducts } from "@/lib/catalog";
import { categoryPath } from "@/lib/category-seo";
import { heroCopy } from "@/lib/hero-copy";
import { productSeo } from "@/lib/product-seo";
import { absoluteUrl, metaDescription, pageMetadata, siteUrl } from "@/lib/site";
import { HolidayNote } from "@/components/HolidayNote";
import { codeAppliesToProduct } from "@/lib/code-eligibility";
import { trimFillerDescription, usefulDetails } from "@/lib/product-copy";
import { jan10Active } from "@/lib/discounts";
import { isTrending } from "@/lib/merch";

export const revalidate = 3600;

export function generateStaticParams() {
  return products.map((product) => ({ id: product.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) return { title: "Product" };
  const seo = productSeo(product.id);
  const derived = metaDescription(`${product.description} Free shipping on orders of $45+.`);
  return pageMetadata({
    title: seo?.title ?? product.name,
    description: seo?.description ?? derived,
    path: `/product/${product.id}`,
    image: product.image,
    ogTitle: product.name,
    ogDescription: seo?.description ?? derived,
    absoluteTitle: Boolean(seo),
    type: "website",
  });
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound();
  const related = relatedProducts(product);
  const productBundles = bundlesForProduct(product.id);
  const boughtTogether = frequentlyBoughtTogether(product.id);
  const hero = heroCopy[product.id];
  const description = trimFillerDescription(product.description);
  const details = usefulDetails(product.details);
  const codeApplies = await codeAppliesToProduct(product.id);
  const codeName = jan10Active() ? "JAN10" : "WELCOME10";
  const categoryHref = categoryPath(product.category, product.subcategory);
  const reviewItem = reviewProduct(product.id, "product")!;
  const reviewData = await getReviewsSafe(reviewItem.id);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: absoluteUrl(product.image),
    description: product.description,
    sku: product.id,
    ...reviewSchema(reviewData),
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: product.price.toFixed(2),
      availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: absoluteUrl(`/product/${product.id}`),
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: product.price >= 45 ? "0.00" : "5.99",
          currency: "USD",
        },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "US" },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "US",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 30,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/ReturnShippingFees",
      },
    },
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Shop", item: `${siteUrl()}/shop` },
      { "@type": "ListItem", position: 2, name: product.category, item: `${siteUrl()}${categoryPath(product.category)}` },
      { "@type": "ListItem", position: 3, name: product.name, item: absoluteUrl(`/product/${product.id}`) },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-32 md:pb-8">
<MetaViewContent catalogId={product.id} id={feedId(product.id)} name={product.name} price={product.price} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
        <Link href="/shop" className="text-forest underline">
          Shop
        </Link>
        {" › "}
        <Link href={categoryHref} className="text-forest underline">
          {product.subcategory || product.category}
        </Link>
      </nav>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-line bg-paper">
          <ProductPhoto src={product.image} alt={product.name} priority sizes="(max-width: 768px) 100vw, 50vw" />
        </div>
        <div>
          <p className="text-sm uppercase tracking-wide text-muted">
            <Link href={categoryHref} className="hover:text-forest">
              {product.category}
            </Link>
          </p>
          {isTrending(product.id) ? (
            <p className="mt-2 inline-block rounded-full bg-clay px-3 py-1 text-xs font-medium text-paper">Trending</p>
          ) : null}
          <h1 className="mt-2 font-serif text-4xl text-forest">{hero?.headline ?? product.name}</h1>
          <p className="mt-3 text-2xl">{money(product.price)}</p>
          {codeApplies ? (
            <p className="mt-1 text-sm text-muted">
              {codeName === "JAN10"
                ? "Use code JAN10. Valid through January 31, 2027. Excludes bundles and sale-priced items."
                : "Use code WELCOME10. First orders only. Excludes bundles and sale-priced items."}
            </p>
          ) : null}
          {hero ? <p className="mt-4 text-muted">{hero.summary}</p> : null}
          {hero && hero.summary !== description ? <p className="mt-3 text-muted">{description}</p> : null}
          {!hero ? <p className="mt-4 text-muted">{description}</p> : null}
          {details.length ? (
            <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">
              {details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          ) : null}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <AddToCartButton id={product.id} inStock={product.inStock} />
            <Link href="/cart" className="inline-flex min-h-11 items-center text-sm text-forest underline">
              View cart
            </Link>
          </div>
          <p className="mt-4 text-sm text-muted">{product.inStock ? "In stock" : "Currently out of stock"}</p>
          <p className="mt-2 text-sm text-muted">
            Typically delivered in {product.deliveryEstimate ?? "3–7 business days"}. Free shipping on orders of $45+; otherwise $5.99. Unused items can
            be returned within 30 days of delivery.
          </p>
          <HolidayNote deliveryEstimate={product.deliveryEstimate} />
          <TrustBadges />
        </div>
      </div>
      <ProductReviews product={reviewItem} data={reviewData} />
      {boughtTogether ? <FrequentlyBoughtTogether bundle={boughtTogether.bundle} items={boughtTogether.items} /> : null}
      {productBundles.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-serif text-3xl text-forest">Save with a bundle</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {productBundles.map((bundle) => (
              <Link key={bundle.id} href={`/bundle/${bundle.id}`} className="rounded-2xl border border-line bg-paper p-4">
                <p className="font-serif text-2xl text-forest">{bundle.name}</p>
                <p className="mt-2 text-sm text-muted">{bundle.description}</p>
                <p className="mt-3 text-sm">
                  {bundleSavingsText(bundle)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      {related.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-serif text-3xl text-forest">You may also like</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            {related.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      ) : null}
      <StickyAddToCart id={product.id} name={product.name} price={product.price} inStock={product.inStock} />
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/components/AddToCartButton";
import { BundleCollage } from "@/components/BundleCollage";
import { LookProductCard } from "@/components/LookProductCard";
import { getBundle, getProduct, money } from "@/lib/catalog";
import { featuredTodayIds, looks, showsProductPhoto } from "@/lib/looks";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Shop this look | True Corner Home",
  description: "Three room looks, each with a bundle and a few pieces to pair with it.",
  path: "/shop-this-look",
  absoluteTitle: true,
});

export default function ShopThisLookPage() {
  const featured = featuredTodayIds.map((id) => getProduct(id)).filter((product) => product != null);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Shop this look</h1>
      <p className="mt-3 max-w-2xl text-muted">Three room looks. Start with the bundle, then add a piece that fits.</p>

      <section className="mt-8">
        <h2 className="font-serif text-3xl text-forest">Featured today</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
          {featured.map((product) => (
            <LookProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <div className="mt-12 space-y-12">
        {looks.map((look) => {
          const bundle = getBundle(look.anchorBundleId);
          if (!bundle) return null;
          const coverAllowed =
            look.coverImage &&
            bundle.productIds.some((id) => getProduct(id)?.image === look.coverImage && showsProductPhoto(id));
          const collageImages = bundle.productIds
            .map((id) => getProduct(id))
            .filter((product) => product && showsProductPhoto(product.id))
            .map((product) => product!.image);
          const pairings = look.productIds.map((id) => getProduct(id)).filter((product) => product != null);
          const handy = look.alsoHandyIds.map((id) => getProduct(id)).filter((product) => product != null);

          return (
            <section key={look.id} id={look.id} className="scroll-mt-24">
              <p className="text-sm font-medium uppercase tracking-[0.16em] text-clay">{look.name}</p>
              <h2 className="mt-2 font-serif text-3xl text-forest">{look.headline}</h2>
              <p className="mt-3 max-w-2xl text-muted">{look.copy}</p>

              <article className="mt-5 overflow-hidden rounded-2xl border border-line bg-paper">
                <Link href={`/bundle/${bundle.id}`} className="relative block aspect-[4/3] bg-cream sm:aspect-[2/1]">
                  {coverAllowed ? (
                    <Image
                      src={look.coverImage}
                      alt={bundle.name}
                      fill
                      className="object-contain"
                      sizes="(max-width: 768px) 100vw, 70vw"
                    />
                  ) : (
                    <BundleCollage images={collageImages} alt={bundle.name} />
                  )}
                </Link>
                <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted">Bundle</p>
                    <h3 className="mt-1 font-serif text-2xl">
                      <Link href={`/bundle/${bundle.id}`}>{bundle.name}</Link>
                    </h3>
                    <p className="mt-1 font-medium">{money(bundle.price)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <AddToCartButton id={bundle.id} inStock={bundle.inStock} />
                    <Link href={`/bundle/${bundle.id}`} className="text-sm text-forest underline-offset-2 hover:underline">
                      View bundle
                    </Link>
                  </div>
                </div>
              </article>

              <h3 className="mt-6 font-serif text-2xl text-forest">Pair with</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {pairings.map((product) => (
                  <LookProductCard key={product.id} product={product} />
                ))}
              </div>

              <h3 className="mt-6 font-serif text-2xl text-forest">Also handy</h3>
              <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-3">
                {handy.map((product) => (
                  <LookProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

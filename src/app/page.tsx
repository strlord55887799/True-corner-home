import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { ProductCard } from "@/components/ProductCard";
import { articles } from "@/lib/articles";
import { categoryPages } from "@/lib/category-seo";
import { featuredBundles, getProduct } from "@/lib/catalog";
import { homepageHeroButtonId, homepageHeroIds } from "@/lib/hero-copy";
import { trendingProducts } from "@/lib/merch";
import { guides } from "@/lib/guides";
import { HOME_OG_ALT, HOME_OG_TITLE, homeHeroSupport, homeMeta } from "@/lib/seasonal-copy";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata() {
  await connection();
  const meta = homeMeta();
  return pageMetadata({
    title: meta.title,
    description: meta.description,
    path: "/",
    absoluteTitle: true,
    image: "/og-home.jpg",
    imageAlt: HOME_OG_ALT,
    ogTitle: HOME_OG_TITLE,
    ogDescription: meta.ogDescription,
  });
}

export default async function HomePage() {
  await connection();
  const products = homepageHeroIds.map((id) => getProduct(id)).filter((product) => product?.inStock);
  const trending = trendingProducts();
  const bundles = featuredBundles();

  return (
    <div>
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-2 md:items-center md:py-14">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-clay">True Corner Home</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-forest sm:text-5xl">A fresh start for every room</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">{homeHeroSupport()}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href={`/product/${homepageHeroButtonId}`} className="rounded-full bg-forest px-5 py-3 text-center font-medium text-paper">
              Shop Magic Static Duster
            </Link>
            <Link href="/shop" className="rounded-full border border-forest px-5 py-3 text-center font-medium text-forest">
              Shop all home goods
            </Link>
          </div>
          <p className="mt-4 text-sm text-muted">Free shipping on orders of $45+ · 30-day returns · Secure checkout with Stripe</p>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line">
          <Image
            src="/images/hero.jpg"
            alt="A bright living space with plants, wood furniture, and a woven basket | True Corner Home"
            fill
            priority
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
      </section>

      {trending.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 py-6">
          <h2 className="font-serif text-3xl text-forest">Trending now</h2>
          <div className="mt-4 flex gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0">
            {trending.map((product, index) => (
              <div key={product.id} className="w-44 shrink-0 lg:w-auto">
                <ProductCard item={product} priority={index < 2} />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-6xl px-4 py-6">
        <h2 className="font-serif text-3xl text-forest">Shop by category</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {categoryPages
            .filter((page) => page.category && !page.subcategory)
            .map((page) => (
              <Link key={page.path} href={page.path} className="rounded-full border border-line bg-paper px-4 py-2 text-sm">
                {page.h1}
              </Link>
            ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl text-forest">Featured</h2>
            <p className="mt-1 text-muted">Storage, lighting, and everyday pieces for a tidier home.</p>
          </div>
          <Link href="/shop/storage-organization" className="hidden text-sm text-forest underline sm:inline">
            See storage
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {products.map((product, index) =>
            product ? <ProductCard key={product.id} item={product} priority={index < 2} /> : null,
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6">
        <Link href="/shop-this-look" className="block rounded-2xl border border-line bg-paper p-5">
          <h2 className="font-serif text-2xl text-forest">Shop this look</h2>
          <p className="mt-2 text-sm text-muted">Three room looks, each with a bundle and a few pieces to pair with it.</p>
        </Link>
      </section>

      {bundles.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 py-10">
          <h2 className="font-serif text-3xl text-forest">Bundles</h2>
          <p className="mt-1 text-muted">A few pieces together, priced as a kit.</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {bundles.map((bundle) => (
              <ProductCard key={bundle.id} item={bundle} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-6xl px-4 py-6">
        <div className="rounded-3xl border border-line bg-paper p-6 sm:p-8">
          <h2 className="font-serif text-3xl text-forest">Builder Tips</h2>
          <p className="mt-2 text-muted">Short guides from the same practical point of view as the shop.</p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {articles.map((article) => (
              <Link key={article.slug} href={`/tips/${article.slug}`} className="rounded-2xl border border-line p-4">
                <h3 className="font-serif text-xl">{article.title}</h3>
                <p className="mt-2 text-sm text-muted">{article.summary}</p>
              </Link>
            ))}
          </div>
          <h2 className="mt-8 font-serif text-3xl text-forest">Home guides</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {guides.map((guide) => (
              <Link key={guide.slug} href={`/guides/${guide.slug}`} className="rounded-2xl border border-line p-4">
                <h3 className="font-serif text-xl">{guide.title}</h3>
                <p className="mt-2 text-sm text-muted">{guide.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

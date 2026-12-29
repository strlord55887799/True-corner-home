import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { articles } from "@/lib/articles";
import { featuredBundles, featuredProducts, money, store } from "@/lib/catalog";

import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "True Corner Home",
  description: "Practical home fixes from True Corner Home. Small organization products and simple DIY supplies.",
  path: "/",
});

export default function HomePage() {
  const products = featuredProducts().slice(0, 6);
  const bundles = featuredBundles();

  return (
    <div>
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-2 md:items-center md:py-14">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-clay">True Corner Home</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-forest sm:text-5xl">
            Practical home fixes for everyday rooms.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            True Corner Home is a small shop for organization products and simple DIY supplies that earn their place
            in a kitchen drawer, closet, or mudroom.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/shop" className="rounded-full bg-forest px-5 py-3 text-center font-medium text-paper">
              Shop the catalog
            </Link>
            <Link href="/about" className="rounded-full border border-forest px-5 py-3 text-center font-medium text-forest">
              About the shop
            </Link>
          </div>
          <p className="mt-4 text-sm text-muted">
            Free shipping on orders of {money(store.freeShippingOver)} or more. Ships from our fulfillment partner, typically delivered in 3–7 business days.
          </p>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line">
          <Image
            src="/images/hero.jpg"
            alt="A tidy home entry with a bench, plant, and everyday household tools"
            fill
            priority
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl text-forest">Featured products</h2>
            <p className="mt-1 text-muted">Small fixes that earn their place in a kitchen drawer or mudroom.</p>
          </div>
          <Link href="/shop" className="hidden text-sm text-forest underline sm:inline">
            See all
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} item={product} />
          ))}
        </div>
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
        </div>
      </section>
    </div>
  );
}

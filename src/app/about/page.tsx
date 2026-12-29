import Image from "next/image";
import Link from "next/link";

import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About",
  description: "About True Corner Home, an online shop for affordable kitchen, bath, storage, cleaning, decor, and household goods.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-8 md:grid-cols-2 md:items-center">
        <div>
          <p className="text-sm uppercase tracking-[0.16em] text-clay">About</p>
          <h1 className="mt-2 font-serif text-4xl text-forest">Practical home goods from Cedar Lake, Indiana</h1>
          <p className="mt-4 text-lg text-muted">
            True Corner Home is an online home-goods store based in Cedar Lake, Indiana. We sell affordable products for
            the kitchen, bath, storage, cleaning, and everyday home projects. Orders ship through our fulfillment partner
            and are typically delivered in 3–7 business days. Payment is completed through Stripe&apos;s secure checkout.
          </p>
          <p className="mt-4 text-muted">
            If something arrives damaged or incorrect, contact us within 7 days with your order number and a photo.
            We&apos;ll replace the item or refund it.
          </p>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line">
          <Image
            src="/images/about.jpg"
            alt="Work gloves, a pencil, and a small level on a wood bench"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-line bg-paper p-5">
          <h2 className="font-serif text-2xl">Useful on purpose</h2>
          <p className="mt-2 text-sm text-muted">
            The catalog stays focused. Each piece is meant for a real household job, such as a picture wall, a sticky
            drawer, or a floor that needs protecting.
          </p>
        </article>
        <article className="rounded-2xl border border-line bg-paper p-5">
          <h2 className="font-serif text-2xl">Straightforward prices</h2>
          <p className="mt-2 text-sm text-muted">
            Every listing shows the retail price up front, with shipping calculated at checkout.
          </p>
        </article>
        <article className="rounded-2xl border border-line bg-paper p-5">
          <h2 className="font-serif text-2xl">Clear listings</h2>
          <p className="mt-2 text-sm text-muted">
            Product pages show the name, price, and details for the item you are buying.
          </p>
        </article>
      </div>
      <p className="mt-8">
        <Link href="/contact" className="text-forest underline">
          Ask a question
        </Link>
      </p>
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";

import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About",
  description: "True Corner Home sells affordable kitchen, bath, storage, cleaning, and household goods. Free shipping on orders of $45+.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-8 md:grid-cols-2 md:items-center">
        <div>
          <p className="text-sm uppercase tracking-[0.16em] text-clay">About</p>
          <h1 className="mt-2 font-serif text-4xl text-forest">About True Corner Home</h1>
          <p className="mt-4 text-lg text-muted">
            True Corner Home sells affordable products for the kitchen, bath, storage, cleaning, and everyday home
            projects. Free shipping on orders of $45 or more. Unused items can be returned within 30 days of delivery.
          </p>
          <p className="mt-4">
            <Link href="/contact" className="text-forest underline">
              Contact us
            </Link>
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
    </div>
  );
}

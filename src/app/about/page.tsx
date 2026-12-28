import Image from "next/image";
import Link from "next/link";
import { store } from "@/lib/catalog";

export const metadata = { title: "About Dan" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-8 md:grid-cols-2 md:items-center">
        <div>
          <p className="text-sm uppercase tracking-[0.16em] text-clay">About</p>
          <h1 className="mt-2 font-serif text-4xl text-forest">Dan Mitchell, home builder</h1>
          <p className="mt-4 text-lg text-muted">
            Dan owns {store.business} in {store.location}. After 20 years of building and fixing houses, he started
            True Corner Home to sell the small products that make everyday home jobs simpler.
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
          <h2 className="font-serif text-2xl">Picked from the jobsite</h2>
          <p className="mt-2 text-sm text-muted">
            The catalog stays small on purpose. Each piece is something Dan would hand a homeowner for a picture wall,
            a sticky drawer, or a floor that needs protecting.
          </p>
        </article>
        <article className="rounded-2xl border border-line bg-paper p-5">
          <h2 className="font-serif text-2xl">Wholesale, then retail</h2>
          <p className="mt-2 text-sm text-muted">
            Dan buys practical goods wholesale, mostly from Eros Wholesale, and resells them at a fair retail price.
            A few shop items, like the cap, tee, and apron, are branded True Corner Home pieces.
          </p>
        </article>
        <article className="rounded-2xl border border-line bg-paper p-5">
          <h2 className="font-serif text-2xl">Straight answers</h2>
          <p className="mt-2 text-sm text-muted">
            If a listing is still a placeholder, the shop says so. Dan can edit names, prices, and stock in the product
            file as the real inventory is confirmed.
          </p>
        </article>
      </div>
      <p className="mt-8">
        <Link href="/contact" className="text-forest underline">
          Ask Dan a question
        </Link>
      </p>
    </div>
  );
}

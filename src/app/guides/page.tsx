import Link from "next/link";
import { guides } from "@/lib/guides";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Home Guides",
  description: "Buying guides for home decor, kitchen organization, entryways, small bathrooms, and new-home essentials.",
  path: "/guides",
});

export default function GuidesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Home guides</h1>
      <p className="mt-2 text-muted">Practical buying guides with products from the shop.</p>
      <div className="mt-6 space-y-4">
        {guides.map((guide) => (
          <Link key={guide.slug} href={`/guides/${guide.slug}`} className="block rounded-2xl border border-line bg-paper p-5">
            <h2 className="font-serif text-2xl">{guide.title}</h2>
            <p className="mt-2 text-sm text-muted">{guide.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

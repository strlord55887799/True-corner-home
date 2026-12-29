import Link from "next/link";
import { articles } from "@/lib/articles";

import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Builder Tips",
  description: "Short household tips from True Corner Home.",
  path: "/tips",
});

export default function TipsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Builder Tips</h1>
      <p className="mt-2 text-muted">Short guides for the small jobs that come up in a lived-in house.</p>
      <div className="mt-6 space-y-4">
        {articles.map((article) => (
          <Link key={article.slug} href={`/tips/${article.slug}`} className="block rounded-2xl border border-line bg-paper p-5">
            <p className="text-xs uppercase tracking-wide text-muted">{article.date}</p>
            <h2 className="mt-1 font-serif text-2xl">{article.title}</h2>
            <p className="mt-2 text-sm text-muted">{article.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

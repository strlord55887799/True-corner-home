import Link from "next/link";
import { notFound } from "next/navigation";
import { articles, getArticle } from "@/lib/articles";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

export const revalidate = 3600;

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return { title: "Builder Tip" };
  const { pageMetadata } = await import("@/lib/site");
  return pageMetadata({
    title: article.title,
    description: article.summary,
    path: `/tips/${article.slug}`,
  });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.summary,
    datePublished: article.date,
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME },
    mainEntityOfPage: absoluteUrl(`/tips/${article.slug}`),
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="text-sm text-muted">{article.date}</p>
      <h1 className="mt-2 font-serif text-4xl text-forest">{article.title}</h1>
      <p className="mt-3 text-lg text-muted">{article.summary}</p>
      <div className="mt-6 space-y-4 text-base leading-7">
        {article.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <Link href="/tips" className="mt-8 inline-block text-forest underline">
        All Builder Tips
      </Link>
    </article>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideBody } from "@/components/GuideBody";
import { getGuide, guides } from "@/lib/guides";
import { SITE_NAME, absoluteUrl, pageMetadata } from "@/lib/site";

export const revalidate = 3600;

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return { title: "Guide" };
  return pageMetadata({
    title: guide.seoTitle,
    description: guide.description,
    path: `/guides/${guide.slug}`,
    absoluteTitle: true,
    type: "article",
  });
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME },
    mainEntityOfPage: absoluteUrl(`/guides/${guide.slug}`),
    ...(guide.date ? { datePublished: guide.date } : {}),
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="text-sm text-muted">
        <Link href="/guides" className="text-forest underline">
          Guides
        </Link>
      </p>
      <h1 className="mt-2 font-serif text-4xl text-forest">{guide.title}</h1>
      {guide.date ? <p className="mt-2 text-sm text-muted">{guide.date}</p> : null}
      <GuideBody markdown={guide.markdown} />
      <Link href="/guides" className="mt-8 inline-block text-forest underline">
        All guides
      </Link>
    </article>
  );
}

import { notFound } from "next/navigation";
import { ShopCatalog } from "@/components/ShopCatalog";
import { categoryFromSlug, categoryPages } from "@/lib/category-seo";
import { pageMetadata, siteUrl } from "@/lib/site";
import { searchCatalog } from "@/lib/catalog";

export function generateStaticParams() {
  return categoryPages.filter((page) => page.category && !page.subcategory).map((page) => ({ slug: page.path.split("/")[2] }));
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { slug } = await params;
  const page = categoryFromSlug(slug);
  if (!page) return { title: "Shop" };
  const { q } = await searchParams;
  const metadata = pageMetadata({
    title: page.title,
    description: page.description,
    path: page.path,
    absoluteTitle: true,
  });
  if (q) return { ...metadata, robots: { index: false, follow: true } };
  return metadata;
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { slug } = await params;
  const page = categoryFromSlug(slug);
  if (!page || !page.category) notFound();
  const query = await searchParams;
  const results = searchCatalog("", page.category, page.subcategory || "");
  const items = page.category === "Bundles" ? results.bundles : results.products;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: page.h1,
    url: `${siteUrl()}${page.path}`,
    numberOfItems: items.length,
    itemListElement: items.slice(0, 24).map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl()}${page.category === "Bundles" ? `/bundle/${item.id}` : `/product/${item.id}`}`,
      name: item.name,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ShopCatalog page={page} query={query.q || ""} pageNumber={Math.max(1, Number(query.page) || 1)} />
    </>
  );
}

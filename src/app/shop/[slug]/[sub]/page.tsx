import { notFound } from "next/navigation";
import { ShopCatalog } from "@/components/ShopCatalog";
import { categoryFromSlug, categoryPages } from "@/lib/category-seo";
import { searchCatalog } from "@/lib/catalog";
import { pageMetadata, siteUrl } from "@/lib/site";

export function generateStaticParams() {
  return categoryPages
    .filter((page) => page.category && page.subcategory)
    .map((page) => {
      const parts = page.path.split("/");
      return { slug: parts[2], sub: parts[3] };
    });
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; sub: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { slug, sub } = await params;
  const page = categoryFromSlug(slug, sub);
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

export default async function SubcategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; sub: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { slug, sub } = await params;
  const page = categoryFromSlug(slug, sub);
  if (!page || !page.category || !page.subcategory) notFound();
  const query = await searchParams;
  const items = searchCatalog("", page.category, page.subcategory).products;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: page.h1,
    url: `${siteUrl()}${page.path}`,
    numberOfItems: items.length,
    itemListElement: items.slice(0, 24).map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl()}/product/${item.id}`,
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

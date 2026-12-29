import { notFound } from "next/navigation";
import { PaginationLinks } from "@/components/PaginationLinks";
import { ShopCatalog } from "@/components/ShopCatalog";
import { categoryFromSlug, categoryPages } from "@/lib/category-seo";
import { searchCatalog } from "@/lib/catalog";
import { shopPageCount, shopPagePath } from "@/lib/pagination";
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
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { slug, sub } = await params;
  const page = categoryFromSlug(slug, sub);
  if (!page) return { title: "Shop" };
  const query = await searchParams;
  const pageNumber = Math.max(1, Number(query.page) || 1);
  const metadata = pageMetadata({
    title: pageNumber > 1 && !query.q ? `${page.title} · Page ${pageNumber}` : page.title,
    description: page.description,
    path: shopPagePath(page.path, query.q ? 1 : pageNumber),
    absoluteTitle: true,
  });
  if (query.q) return { ...metadata, robots: { index: false, follow: true } };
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
  const items = searchCatalog(query.q || "", page.category, page.subcategory).products;
  const pages = shopPageCount(items.length);
  const current = Math.min(Math.max(1, Number(query.page) || 1), pages);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: page.h1,
    url: `${siteUrl()}${shopPagePath(page.path, current)}`,
    numberOfItems: items.length,
    itemListElement: items.slice((current - 1) * 24, current * 24).map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl()}/product/${item.id}`,
      name: item.name,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {!query.q ? (
        <PaginationLinks
          prev={current > 1 ? shopPagePath(page.path, current - 1) : undefined}
          next={current < pages ? shopPagePath(page.path, current + 1) : undefined}
        />
      ) : null}
      <ShopCatalog page={page} query={query.q || ""} pageNumber={current} />
    </>
  );
}

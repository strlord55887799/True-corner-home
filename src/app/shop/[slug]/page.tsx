import { connection } from "next/server";
import { notFound } from "next/navigation";
import { PaginationLinks } from "@/components/PaginationLinks";
import { ShopCatalog } from "@/components/ShopCatalog";
import { categoryFromSlug, categoryPages } from "@/lib/category-seo";
import { pageMetadata, siteUrl } from "@/lib/site";
import { searchCatalog } from "@/lib/catalog";
import { shopPageCount, shopPagePath } from "@/lib/pagination";

export function generateStaticParams() {
  return categoryPages.filter((page) => page.category && !page.subcategory).map((page) => ({ slug: page.path.split("/")[2] }));
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { slug } = await params;
  const page = categoryFromSlug(slug);
  if (!page) return { title: "Shop" };
  const query = await searchParams;
  const pageNumber = Math.max(1, Number(query.page) || 1);
  const metadata = pageMetadata({
    title: pageNumber > 1 ? `${page.title} · Page ${pageNumber}` : page.title,
    description: page.description,
    path: shopPagePath(page.path, query.q ? 1 : pageNumber),
    absoluteTitle: true,
    ogTitle: page.path === "/shop/storage-organization" ? "Organize Your Home for Less | True Corner Home" : page.title,
    ogDescription:
      page.path === "/shop/storage-organization"
        ? "Foldable bins, shoe racks, and baskets for a fresh start at home. Free shipping on orders of $45+."
        : page.description,
  });
  if (query.q) return { ...metadata, robots: { index: false, follow: true } };
  return metadata;
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await connection();
  const { slug } = await params;
  const page = categoryFromSlug(slug);
  if (!page || !page.category) notFound();
  const query = await searchParams;
  const results = searchCatalog(query.q || "", page.category, page.subcategory || "");
  const items = page.category === "Bundles" ? results.bundles : results.products;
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
      url: `${siteUrl()}${page.category === "Bundles" ? `/bundle/${item.id}` : `/product/${item.id}`}`,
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

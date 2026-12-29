import { PaginationLinks } from "@/components/PaginationLinks";
import { ShopCatalog } from "@/components/ShopCatalog";
import { searchCatalog } from "@/lib/catalog";
import { shopPage } from "@/lib/category-seo";
import { shopPageCount, shopPagePath } from "@/lib/pagination";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q, page } = await searchParams;
  if (q) {
    return {
      ...pageMetadata({
        title: "Search",
        description: "Search True Corner Home for household products.",
        path: "/shop",
      }),
      robots: { index: false, follow: true },
    };
  }
  const pageNumber = Math.max(1, Number(page) || 1);
  return pageMetadata({
    title: pageNumber > 1 ? `${shopPage.title} · Page ${pageNumber}` : shopPage.title,
    description: shopPage.description,
    path: shopPagePath("/shop", pageNumber),
    absoluteTitle: true,
  });
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const results = searchCatalog(params.q || "", "All");
  const pages = shopPageCount(results.bundles.length + results.products.length);
  const current = Math.min(Math.max(1, Number(params.page) || 1), pages);
  return (
    <>
      {!params.q ? (
        <PaginationLinks
          prev={current > 1 ? shopPagePath("/shop", current - 1) : undefined}
          next={current < pages ? shopPagePath("/shop", current + 1) : undefined}
        />
      ) : null}
      <ShopCatalog page={shopPage} query={params.q || ""} pageNumber={current} />
    </>
  );
}

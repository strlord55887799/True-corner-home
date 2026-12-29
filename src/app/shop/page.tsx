import { ShopCatalog } from "@/components/ShopCatalog";
import { shopPage } from "@/lib/category-seo";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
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
  return pageMetadata({
    title: shopPage.title,
    description: shopPage.description,
    path: "/shop",
    absoluteTitle: true,
  });
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const params = await searchParams;
  return <ShopCatalog page={shopPage} query={params.q || ""} pageNumber={Math.max(1, Number(params.page) || 1)} />;
}

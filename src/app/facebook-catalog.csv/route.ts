import { bundles, products } from "@/lib/catalog";
import { feedId } from "@/lib/feed-ids";
import { SITE_NAME, absoluteUrl, csvEscape, siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export function GET() {
  const header = ["id", "title", "description", "availability", "condition", "price", "link", "image_link", "brand", "identifier_exists"];
  const catalogItems = [
    ...products.map((product) => ({ ...product, path: `/product/${product.id}` })),
    ...bundles.map((bundle) => ({ ...bundle, path: `/bundle/${bundle.id}` })),
  ];
  const rows = catalogItems.map((product) =>
    [
      feedId(product.id),
      product.name,
      product.description,
      product.inStock ? "in stock" : "out of stock",
      "new",
      `${product.price.toFixed(2)} USD`,
      `${siteUrl()}${product.path}`,
      absoluteUrl(product.image),
      ("brand" in product && product.brand) || SITE_NAME,
      "no",
    ]
      .map(csvEscape)
      .join(","),
  );
  return new Response([header.join(","), ...rows].join("\n") + "\n", {
    headers: { "content-type": "text/csv; charset=utf-8" },
  });
}

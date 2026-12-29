import { listedBundles, products, store } from "@/lib/catalog";
import { feedId } from "@/lib/feed-ids";
import { SITE_NAME, absoluteUrl, googleCategory, siteUrl, xmlEscape } from "@/lib/site";

export const dynamic = "force-dynamic";

export function GET() {
  const catalogItems = [
    ...products.map((product) => ({ ...product, path: `/product/${product.id}` })),
    ...listedBundles().map((bundle) => ({ ...bundle, path: `/bundle/${bundle.id}` })),
  ];
  const items = catalogItems
    .map((product) => {
      const link = `${siteUrl()}${product.path}`;
      return `    <item>
      <g:id>${xmlEscape(feedId(product.id))}</g:id>
      <title>${xmlEscape(product.name)}</title>
      <description>${xmlEscape(product.description)}</description>
      <link>${xmlEscape(link)}</link>
      <g:image_link>${xmlEscape(absoluteUrl(product.image))}</g:image_link>
      <g:price>${product.price.toFixed(2)} USD</g:price>
      <g:availability>${product.inStock ? "in stock" : "out of stock"}</g:availability>
      <g:condition>new</g:condition>
      <g:brand>${xmlEscape(("brand" in product && product.brand) || SITE_NAME)}</g:brand>
      <g:identifier_exists>no</g:identifier_exists>
      <g:google_product_category>${xmlEscape(googleCategory(product.category))}</g:google_product_category>
      <g:shipping>
        <g:country>US</g:country>
        <g:service>Standard</g:service>
        <g:price>${(product.price >= store.freeShippingOver ? 0 : store.shippingFlatRate).toFixed(2)} USD</g:price>
      </g:shipping>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${xmlEscape(SITE_NAME)}</title>
    <link>${siteUrl()}</link>
    <description>Product feed for ${xmlEscape(SITE_NAME)}</description>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "content-type": "application/xml; charset=utf-8" },
  });
}

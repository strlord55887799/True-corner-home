import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/orders", "/promo", "/cart", "/checkout", "/order/", "/unsubscribe"],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}

import type { MetadataRoute } from "next";
import { articles } from "@/lib/articles";
import { bundles, products } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/shop", "/about", "/contact", "/shipping", "/returns", "/privacy", "/tips"].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "/" ? 1 : 0.7,
  }));
  const productPages = products.map((product) => ({
    url: `${SITE_URL}/product/${product.id}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));
  const bundlePages = bundles.map((bundle) => ({
    url: `${SITE_URL}/bundle/${bundle.id}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));
  const tipPages = articles.map((article) => ({
    url: `${SITE_URL}/tips/${article.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));
  return [...pages, ...productPages, ...bundlePages, ...tipPages];
}

import type { MetadataRoute } from "next";
import { articles } from "@/lib/articles";
import { bundles, products } from "@/lib/catalog";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages = ["/", "/shop", "/about", "/contact", "/shipping", "/returns", "/privacy", "/tips"].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "/" ? 1 : 0.7,
  }));
  const productPages = products.map((product) => ({
    url: `${base}/product/${product.id}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));
  const bundlePages = bundles.map((bundle) => ({
    url: `${base}/bundle/${bundle.id}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));
  const tipPages = articles.map((article) => ({
    url: `${base}/tips/${article.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));
  return [...pages, ...productPages, ...bundlePages, ...tipPages];
}

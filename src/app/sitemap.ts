import type { MetadataRoute } from "next";
import { articles } from "@/lib/articles";
import { categoryPages } from "@/lib/category-seo";
import { bundles, products } from "@/lib/catalog";
import { guides } from "@/lib/guides";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages = ["/", "/shop", "/shop-this-look", "/guides", "/about", "/contact", "/shipping", "/returns", "/privacy", "/terms", "/tips"].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "/" ? 1 : 0.7,
  }));
  const categoryEntries = categoryPages
    .filter((page) => page.path !== "/shop")
    .map((page) => ({
      url: `${base}${page.path}`,
      changeFrequency: "weekly" as const,
      priority: page.subcategory ? 0.7 : 0.9,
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
  const guidePages = guides.map((guide) => ({
    url: `${base}/guides/${guide.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));
  return [...pages, ...categoryEntries, ...productPages, ...bundlePages, ...tipPages, ...guidePages];
}

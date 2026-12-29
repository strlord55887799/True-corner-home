const FALLBACK_SITE_URL = "https://true-corner-home.apps.grok.bot";
export const SITE_NAME = "True Corner Home";
export const SUPPORT_EMAIL = "support@truecornerhome.com";

export function supportEmail(): string {
  return process.env.SUPPORT_EMAIL?.trim() || SUPPORT_EMAIL;
}

export function metaDescription(text: string, limit = 155): string {
  const value = text.trim();
  if (value.length <= limit) return value;
  const sliced = value.slice(0, limit - 1);
  const breakAt = Math.max(sliced.lastIndexOf(" "), sliced.lastIndexOf("."));
  return `${(breakAt > 80 ? sliced.slice(0, breakAt) : sliced).trim()}…`;
}

export function siteUrl(): string {
  const value = process.env.SITE_URL?.trim().replace(/\/$/, "") ?? "";
  return value || FALLBACK_SITE_URL;
}

export function absoluteUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export function pageMetadata(options: {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  ogTitle?: string;
  ogDescription?: string;
  absoluteTitle?: boolean;
  type?: "website" | "article";
}) {
  const image = absoluteUrl(options.image || "/og.jpg");
  const url = absoluteUrl(options.path);
  const ogTitle = options.ogTitle || options.title;
  const ogDescription = options.ogDescription || options.description;
  return {
    title: options.absoluteTitle ? { absolute: options.title } : options.title,
    description: options.description,
    alternates: { canonical: url },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url,
      siteName: SITE_NAME,
      type: options.type ?? "website",
      images: [{ url: image, alt: options.imageAlt || ogTitle }],
    },
    twitter: {
      card: "summary_large_image" as const,
      title: ogTitle,
      description: ogDescription,
      images: [image],
    },
  };
}

export function googleCategory(category: string): string {
  switch (category) {
    case "Tools":
    case "Hardware & Tools":
      return "Hardware > Tools";
    case "Lighting":
      return "Home & Garden > Lighting";
    case "Home Decor":
      return "Home & Garden > Decor";
    case "Kitchen":
    case "Kitchen & Dining":
      return "Home & Garden > Kitchen & Dining";
    case "Bath":
      return "Home & Garden > Bathroom Accessories";
    case "Outdoor & Garden":
      return "Home & Garden > Lawn & Garden";
    case "Seasonal":
      return "Home & Garden > Decor";
    case "Storage":
    case "Organization":
    case "Storage & Organization":
      return "Home & Garden > Household Supplies > Storage & Organization";
    case "Laundry":
      return "Home & Garden > Household Supplies > Laundry Supplies";
    case "Cleaning":
      return "Home & Garden > Household Supplies > Household Cleaning Supplies";
    case "Floor & Wall Care":
      return "Home & Garden > Decor";
    default:
      return "Home & Garden";
  }
}

export function xmlEscape(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replaceAll('"', '""')}"`;
  return value;
}

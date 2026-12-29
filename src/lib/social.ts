export const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61598186461270";

export type SocialLink = {
  name: "Facebook" | "Instagram";
  href: string;
};

function safeHttpsUrl(value: string | undefined): string {
  const href = value?.trim() ?? "";
  if (!href.startsWith("https://")) return "";
  return href;
}

export function instagramUrl(): string {
  return safeHttpsUrl(process.env.SOCIAL_INSTAGRAM_URL) || safeHttpsUrl(process.env.NEXT_PUBLIC_INSTAGRAM_URL);
}

export function socialLinks(): SocialLink[] {
  const links: SocialLink[] = [{ name: "Facebook", href: FACEBOOK_URL }];
  const instagram = instagramUrl();
  if (instagram) links.push({ name: "Instagram", href: instagram });
  return links;
}

export function socialSameAs(): string[] {
  return socialLinks().map((link) => link.href);
}

export function socialEmailLines(): string[] {
  return ["Follow us for weekly deals", ...socialLinks().map((link) => `${link.name}: ${link.href}`)];
}

export function marketingSocialLines(): string[] {
  return ["Follow us on Facebook for weekly deals", ...socialLinks().map((link) => `${link.name}: ${link.href}`)];
}


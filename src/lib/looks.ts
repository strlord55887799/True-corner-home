import looksFile from "../../data/looks.json" with { type: "json" };

export type Look = {
  id: string;
  name: string;
  anchorBundleId: string;
  coverImage: string;
  productIds: string[];
  alsoHandyIds: string[];
  headline: string;
  copy: string;
};

export const hiddenImageIds = new Set(looksFile.hiddenImageIds);
export const featuredTodayIds = looksFile.featuredTodayIds;
export const looks = looksFile.looks as Look[];

export function showsProductPhoto(productId: string): boolean {
  return !hiddenImageIds.has(productId);
}

export function shortProductLine(description: string): string {
  const sentence = description.trim().split(/(?<=\.)\s/)[0] ?? description.trim();
  if (sentence.length <= 140) return sentence;
  const sliced = sentence.slice(0, 139);
  const breakAt = sliced.lastIndexOf(" ");
  return `${(breakAt > 60 ? sliced.slice(0, breakAt) : sliced).trim()}…`;
}

import merch from "../../data/merch.json" with { type: "json" };
import { getProduct, type Product } from "./catalog";

export const trendingIds = merch.trending as string[];

export function isTrending(id: string): boolean {
  return trendingIds.includes(id);
}

export function trendingProducts(): Product[] {
  return trendingIds
    .map((id) => getProduct(id))
    .filter((product): product is Product => product != null && product.inStock);
}

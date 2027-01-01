import { reviewProduct, type ReviewProduct } from "@/lib/review-store";

export type ReviewSearch = Record<string, string | string[] | undefined>;

export function selectedReviewProduct(query: ReviewSearch): ReviewProduct | null {
  if (typeof query.bundle === "string" && query.bundle) return reviewProduct(query.bundle, "bundle");
  if (typeof query.product === "string" && query.product) return reviewProduct(query.product, "product");
  return null;
}

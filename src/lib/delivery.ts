import { getBundle, getProduct } from "./catalog";

export const DEFAULT_DELIVERY_ESTIMATE = "3–7 business days";

function estimate(id: string): string {
  const product = getProduct(id);
  if (product) return product.deliveryEstimate ?? DEFAULT_DELIVERY_ESTIMATE;
  const bundle = getBundle(id);
  if (bundle) {
    if (bundle.deliveryEstimate) return bundle.deliveryEstimate;
    for (const part of bundle.productIds) {
      const custom = getProduct(part)?.deliveryEstimate;
      if (custom) return custom;
    }
  }
  return DEFAULT_DELIVERY_ESTIMATE;
}

export function deliveryNotes(items: { id: string; name: string }[]): string[] {
  if (!items.some((item) => estimate(item.id) !== DEFAULT_DELIVERY_ESTIMATE)) return [];
  const notes = items.map((item) => item.name + ": typically delivered in " + estimate(item.id) + ".");
  if (new Set(items.map((item) => estimate(item.id))).size > 1) {
    notes.push("Items with different delivery times may arrive separately.");
  }
  return notes;
}

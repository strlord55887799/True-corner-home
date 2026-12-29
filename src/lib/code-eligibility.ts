import "server-only";
import { getProduct } from "./catalog";
import { CODE_DISCOUNT_RATE, excludedByMargin } from "./discounts";
import { getSupplierCosts } from "./supplier";

export async function codeAppliesToProduct(id: string): Promise<boolean> {
  const product = getProduct(id);
  if (!product || product.noDiscount) return false;
  const costs = await getSupplierCosts([id]);
  if (!costs) return true;
  const cost = costs.get(id);
  if (cost === undefined) return true;
  return !excludedByMargin(product.price, cost, CODE_DISCOUNT_RATE);
}

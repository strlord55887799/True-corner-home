import catalog from "../../data/products.json" with { type: "json" };
import { money as formatMoney, shippingFor as shippingAmount } from "./money";

export type Product = {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  image: string;
  inStock: boolean;
  featured?: boolean;
  placeholder?: boolean;
  details?: string[];
  bestSeller?: boolean;
  brand?: string;
  subcategory?: string;
  noDiscount?: boolean;
  deliveryEstimate?: string;
};

export type Bundle = {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  image: string;
  inStock: boolean;
  featured?: boolean;
  placeholder?: boolean;
  productIds: string[];
  fixedPrice?: number;
  listedThrough?: string;
  noDiscount?: boolean;
  deliveryEstimate?: string;
};

export type StoreSettings = {
  name: string;
  tagline: string;
  shippingFlatRate: number;
  freeShippingOver: number;
};

export type Sellable = {
  id: string;
  kind: "product" | "bundle";
  name: string;
  price: number;
  description: string;
  category: string;
  image: string;
  inStock: boolean;
  featured?: boolean;
  placeholder?: boolean;
  details?: string[];
  bestSeller?: boolean;
  productIds?: string[];
};

export const store = catalog.store as StoreSettings;
export const products = (catalog.products as Product[]).map((product) =>
  product.category === "Tools" ? { ...product, category: "Hardware & Tools" } : product,
);

export function bundleItemTotal(productIds: string[]): number {
  return Math.round(productIds.reduce((sum, id) => sum + (getProduct(id)?.price ?? 0), 0) * 100) / 100;
}

export function bundlePriceFromItems(productIds: string[]): number {
  const targetCents = Math.floor(bundleItemTotal(productIds) * 0.9 * 100 + 1e-6);
  let priceCents = targetCents;
  while (priceCents > 0 && priceCents % 100 !== 49 && priceCents % 100 !== 99) priceCents -= 1;
  return priceCents / 100;
}

export const bundles = (catalog.bundles as Bundle[]).map((bundle) => ({
  ...bundle,
  price: bundle.fixedPrice ?? bundlePriceFromItems(bundle.productIds),
}));

export function bundleListed(bundle: Bundle, now = new Date()): boolean {
  if (!bundle.listedThrough) return true;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${read("year")}-${read("month")}-${read("day")}` <= bundle.listedThrough;
}

export function listedBundles(now = new Date()): Bundle[] {
  return bundles.filter((bundle) => bundle.inStock && bundleListed(bundle, now));
}

export function bundleDelivered(price: number): number {
  return Math.round((price + shippingFor(price)) * 100) / 100;
}

export function bundleSavings(bundle: Bundle): number {
  const separate = bundleDelivered(bundleItemTotal(bundle.productIds));
  const bundled = bundleDelivered(bundle.price);
  return Math.round((separate - bundled) * 100) / 100;
}

export function bundleSavingsText(bundle: Bundle): string {
  const savings = money(bundleSavings(bundle));
  if (bundle.price < store.freeShippingOver) {
    return `Save ${savings} compared with buying separately.`;
  }
  return `Save ${savings} compared with buying separately. Free shipping included.`;
}

export function money(amount: number): string {
  return formatMoney(amount);
}

export function cents(amount: number): number {
  return Math.round(amount * 100);
}

const collageExcludedIds = new Set([
  "faux-fur-collapsible-storage-ottoman-cube",
  "daisy-led-string-lights",
]);

export function bundleCollageImages(productIds: string[]): string[] {
  return [...new Set(productIds
    .filter((id) => !collageExcludedIds.has(id))
    .map((id) => getProduct(id)?.image)
    .filter((image): image is string => Boolean(image)))];
}

export function getProduct(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

export function getBundle(id: string): Bundle | undefined {
  return bundles.find((bundle) => bundle.id === id);
}

export function getSellable(id: string): Sellable | undefined {
  const product = getProduct(id);
  if (product) {
    return { ...product, kind: "product" };
  }
  const bundle = getBundle(id);
  if (bundle) {
    return { ...bundle, kind: "bundle" };
  }
  return undefined;
}

export function categories(): string[] {
  return [...new Set(products.map((product) => product.category))];
}

export function featuredProducts(): Product[] {
  return products.filter((product) => product.featured && product.inStock);
}

export function featuredBundles(now = new Date()): Bundle[] {
  return listedBundles(now).filter((bundle) => bundle.featured);
}

export function searchCatalog(query: string, category: string, subcategory = ""): { products: Product[]; bundles: Bundle[] } {
  const needle = query.trim().toLowerCase();
  const matches = (item: { name: string; description: string; category: string; subcategory?: string }) => {
    const inCategory = category === "All" || category === "" || item.category === category;
    if (!inCategory) return false;
    if (subcategory && item.subcategory !== subcategory) return false;
    if (!needle) return true;
    return `${item.name} ${item.description} ${item.category} ${item.subcategory ?? ""}`.toLowerCase().includes(needle);
  };

  return {
    products: products.filter(matches),
    bundles: category === "All" || category === "" || category === "Bundles" ? listedBundles().filter(matches) : [],
  };
}

export function shippingFor(subtotal: number): number {
  return shippingAmount(subtotal, store.freeShippingOver, store.shippingFlatRate);
}

function hashSeed(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededOrder<T>(items: T[], seed: string): T[] {
  const copy = [...items];
  let state = hashSeed(seed) || 1;
  for (let index = copy.length - 1; index > 0; index -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const swap = state % (index + 1);
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

export function relatedProducts(product: Product, limit = 4): Product[] {
  const pool = products.filter((item) => item.id !== product.id && item.inStock);
  const sameSub = product.subcategory
    ? pool.filter((item) => item.category === product.category && item.subcategory === product.subcategory)
    : [];
  const sameSubIds = new Set(sameSub.map((item) => item.id));
  const sameCategory = pool.filter((item) => item.category === product.category && !sameSubIds.has(item.id));
  const others = pool.filter((item) => item.category !== product.category);
  return [
    ...seededOrder(sameSub, `${product.id}:sub`),
    ...seededOrder(sameCategory, `${product.id}:category`),
    ...seededOrder(others, `${product.id}:mix`),
  ].slice(0, limit);
}

export function bundlesForProduct(productId: string): Bundle[] {
  return listedBundles().filter((bundle) => bundle.productIds.includes(productId));
}

export function frequentlyBoughtTogether(productId: string): { bundle: Bundle; items: Product[] } | null {
  const bundle = bundlesForProduct(productId)[0];
  if (!bundle) return null;
  const items = bundle.productIds
    .filter((id) => id !== productId)
    .map((id) => getProduct(id))
    .filter((item): item is Product => item != null && item.inStock)
    .slice(0, 3);
  if (items.length === 0) return null;
  return { bundle, items };
}

export type CartItemView = {
  id: string;
  name: string;
  price: number;
  image: string;
  inStock: boolean;
  deliveryEstimate?: string;
};

export function cartItemView(id: string): CartItemView | undefined {
  const item = getSellable(id);
  if (!item) return undefined;
  const bundle = getBundle(item.id);
  const deliveryEstimate = getProduct(item.id)?.deliveryEstimate ?? bundle?.deliveryEstimate;
  return { id: item.id, name: item.name, price: item.price, image: item.image, inStock: item.inStock,
    ...(deliveryEstimate ? { deliveryEstimate } : {}) };
}

export function cartCategoryUpsells(cartIds: string[], limit = 3): CartItemView[] {
  const categories = new Set(
    cartIds
      .map((id) => getProduct(id)?.category ?? getBundle(id)?.category)
      .filter((category): category is string => Boolean(category && category !== "Bundles")),
  );
  if (categories.size === 0) return [];
  return products
    .filter((item) => item.inStock && categories.has(item.category) && !cartIds.includes(item.id) && item.price >= 8 && item.price <= 20)
    .sort((a, b) => b.price - a.price || a.id.localeCompare(b.id))
    .slice(0, limit)
    .map((item) => ({ id: item.id, name: item.name, price: item.price, image: item.image, inStock: item.inStock }));
}

export function gapCloserProducts(excludeIds: string[], gap: number, limit = 4): CartItemView[] {
  const available = products.filter((item) => item.inStock && !excludeIds.includes(item.id) && item.price >= 8 && item.price <= 20);
  const closesGap = available.filter((item) => item.price >= gap).sort((a, b) => a.price - b.price || a.id.localeCompare(b.id));
  const towardGap = available.filter((item) => item.price < gap).sort((a, b) => b.price - a.price || a.id.localeCompare(b.id));
  return [...closesGap, ...towardGap].slice(0, limit).map((item) => ({
    id: item.id,
    name: item.name,
    price: item.price,
    image: item.image,
    inStock: item.inStock,
  }));
}

export function upsellProducts(excludeIds: string[], limit = 3): Product[] {
  return products
    .filter((item) => item.inStock && item.price < 6 && !excludeIds.includes(item.id))
    .sort((a, b) => a.price - b.price)
    .slice(0, limit);
}

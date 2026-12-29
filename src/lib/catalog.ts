import catalog from "../../data/products.json";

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
};

export type StoreSettings = {
  name: string;
  tagline: string;
  location: string;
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
export const products = catalog.products as Product[];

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
  price: bundlePriceFromItems(bundle.productIds),
}));

export function money(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

export function cents(amount: number): number {
  return Math.round(amount * 100);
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

export function featuredBundles(): Bundle[] {
  return bundles.filter((bundle) => bundle.featured && bundle.inStock);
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
    bundles: category === "All" || category === "" || category === "Bundles" ? bundles.filter(matches) : [],
  };
}

export function shippingFor(subtotal: number): number {
  if (subtotal <= 0) return 0;
  if (subtotal >= store.freeShippingOver) return 0;
  return store.shippingFlatRate;
}

export function relatedProducts(product: Product, limit = 4): Product[] {
  const same = products.filter((item) => item.id !== product.id && item.inStock && item.category === product.category);
  const others = products.filter((item) => item.id !== product.id && item.inStock && item.category !== product.category);
  return [...same, ...others].slice(0, limit);
}

export function upsellProducts(excludeIds: string[], limit = 3): Product[] {
  return products
    .filter((item) => item.inStock && item.price < 6 && !excludeIds.includes(item.id))
    .sort((a, b) => a.price - b.price)
    .slice(0, limit);
}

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
  owner: string;
  business: string;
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
  productIds?: string[];
};

export const store = catalog.store as StoreSettings;
export const products = catalog.products as Product[];
export const bundles = catalog.bundles as Bundle[];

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

export function searchCatalog(query: string, category: string): { products: Product[]; bundles: Bundle[] } {
  const needle = query.trim().toLowerCase();
  const matches = (item: { name: string; description: string; category: string }) => {
    const inCategory = category === "All" || category === "" || item.category === category;
    if (!inCategory) return false;
    if (!needle) return true;
    return `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(needle);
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

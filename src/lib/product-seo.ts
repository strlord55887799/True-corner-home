export type ProductSeo = {
  title: string;
  description: string;
};

const overrides: Record<string, ProductSeo> = {
  "red-rectangular-table-covers": {
    title: "Red Rectangular Table Covers | True Corner Home",
    description:
      "Cover your table in red with a rectangular plastic table cover. Shop affordable party and dining supplies. Free shipping on orders of $45+.",
  },
  "stainless-steel-salad-servers": {
    title: "Stainless Steel Salad Servers | True Corner Home",
    description:
      "Serve green salads, fruit, and potato salad with stainless steel salad servers from Chef Craft. Free shipping on True Corner Home orders of $45+.",
  },
  "cleaning-track-brush-8in-cleans-sliding-doors-window-etc-cleaning-tcd": {
    title: "Window & Door Track Cleaning Brush | True Corner Home",
    description:
      "Clean sliding door and window tracks with an 8-inch track cleaning brush. Shop everyday cleaning supplies. Free shipping on orders of $45+.",
  },
};

export function productSeo(id: string): ProductSeo | undefined {
  return overrides[id];
}

import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { bundles, categories, searchCatalog } from "@/lib/catalog";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Shop",
  description: "Shop hardware, tools, lighting, home decor, cleaning supplies, and household basics from True Corner Home.",
  path: "/shop",
});

const PAGE_SIZE = 24;

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; subcategory?: string; q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const category = params.category || "All";
  const subcategory = params.subcategory || "";
  const query = params.q || "";
  const page = Math.max(1, Number(params.page) || 1);
  const results = searchCatalog(query, category, subcategory);
  const subcategories = category === "All" || category === "Bundles"
    ? []
    : [...new Set(searchCatalog("", category).products.map((product) => product.subcategory).filter(Boolean))] as string[];
  const items = [
    ...(category === "All" || category === "Bundles" || category === "" ? results.bundles : []),
    ...(category === "Bundles" ? [] : results.products),
  ];
  const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const visible = items.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const options = ["All", ...categories(), ...(bundles.length > 0 ? ["Bundles"] : [])];

  function href(next: { category?: string; subcategory?: string; page?: number }) {
    const search = new URLSearchParams();
    const nextCategory = next.category ?? category;
    const nextSub = next.subcategory ?? (next.category && next.category !== category ? "" : subcategory);
    if (nextCategory && nextCategory !== "All") search.set("category", nextCategory);
    if (nextSub) search.set("subcategory", nextSub);
    if (query) search.set("q", query);
    if ((next.page ?? 1) > 1) search.set("page", String(next.page));
    const value = search.toString();
    return value ? `/shop?${value}` : "/shop";
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Shop</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Hardware, lighting, home decor, cleaning supplies, and bundles. Filter by category or search for what you need.
      </p>
      <form className="mt-6" action="/shop">
        {category !== "All" ? <input type="hidden" name="category" value={category} /> : null}
        {subcategory ? <input type="hidden" name="subcategory" value={subcategory} /> : null}
        <label className="block text-sm font-medium" htmlFor="shop-search">
          Search
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="shop-search"
            name="q"
            defaultValue={query}
            placeholder="Search pads, tape, organizer..."
            className="w-full rounded-2xl border border-line bg-paper px-4 py-3"
          />
          <button type="submit" className="rounded-full bg-forest px-4 py-2 text-sm font-medium text-paper">
            Search
          </button>
        </div>
      </form>
      <div className="mt-4 flex flex-wrap gap-2">
        {options.map((option) => (
          <Link
            key={option}
            href={href({ category: option, page: 1 })}
            className={`rounded-full px-4 py-2 text-sm ${
              category === option ? "bg-forest text-paper" : "border border-line bg-paper"
            }`}
          >
            {option}
          </Link>
        ))}
      </div>
      {subcategories.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            href={href({ subcategory: "", page: 1 })}
            className={`rounded-full px-3 py-1 text-sm ${subcategory === "" ? "bg-forest text-paper" : "border border-line bg-paper"}`}
          >
            All {category}
          </Link>
          {subcategories.map((option) => (
            <Link
              key={option}
              href={href({ subcategory: option, page: 1 })}
              className={`rounded-full px-3 py-1 text-sm ${subcategory === option ? "bg-forest text-paper" : "border border-line bg-paper"}`}
            >
              {option}
            </Link>
          ))}
        </div>
      ) : null}
      {visible.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-line bg-paper p-6 text-muted">No products match that search.</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>
      )}
      {pages > 1 ? (
        <div className="mt-6 flex items-center justify-between text-sm">
          {current > 1 ? <Link href={href({ page: current - 1 })}>Previous</Link> : <span />}
          <span>
            Page {current} of {pages}
          </span>
          {current < pages ? <Link href={href({ page: current + 1 })}>Next</Link> : <span />}
        </div>
      ) : null}
    </div>
  );
}

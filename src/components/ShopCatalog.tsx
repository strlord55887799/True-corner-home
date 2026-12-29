import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { categoryPages, categoryPath, type CategoryPage } from "@/lib/category-seo";
import { bundles, categories, searchCatalog } from "@/lib/catalog";
import { SHOP_PAGE_SIZE, shopPageCount } from "@/lib/pagination";

export function ShopCatalog({
  page,
  query,
  pageNumber,
}: {
  page: CategoryPage;
  query: string;
  pageNumber: number;
}) {
  const category = page.category || "All";
  const subcategory = page.subcategory || "";
  const results = searchCatalog(query, category, subcategory);
  const subcategories =
    category === "All" || category === "Bundles"
      ? []
      : ([...new Set(searchCatalog("", category).products.map((product) => product.subcategory).filter(Boolean))] as string[]);
  const items = [
    ...(category === "All" || category === "Bundles" || category === "" ? results.bundles : []),
    ...(category === "Bundles" ? [] : results.products),
  ];
  const pages = shopPageCount(items.length);
  const current = Math.min(pageNumber, pages);
  const visible = items.slice((current - 1) * SHOP_PAGE_SIZE, current * SHOP_PAGE_SIZE);
  const options = ["All", ...categories(), ...(bundles.length > 0 ? ["Bundles"] : [])];

  function href(next: { category?: string; subcategory?: string; page?: number }) {
    const nextCategory = next.category ?? category;
    const nextSub = next.subcategory ?? (next.category ? "" : subcategory);
    const path = categoryPath(nextCategory, nextSub);
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    if ((next.page ?? 1) > 1) search.set("page", String(next.page));
    const value = search.toString();
    return value ? `${path}?${value}` : path;
  }

  const showCopy = current === 1 && !query;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">{page.h1}</h1>
      <p className="mt-2 max-w-2xl truncate text-muted">{page.description.split(". ")[0]}.</p>
      <form className="mt-6" action={page.path}>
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
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-4">
          {visible.map((item, index) => (
            <ProductCard key={item.id} item={item} priority={index < 3} />
          ))}
        </div>
      )}
      {showCopy ? (
        <div className="mt-8 max-w-3xl space-y-3 text-muted">
          {page.copy.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      ) : null}
      {pages > 1 ? (
        <div className="mt-6 flex items-center justify-between text-sm">
          {current > 1 ? <Link href={href({ page: current - 1 })}>Previous</Link> : <span />}
          <span>
            Page {current} of {pages}
          </span>
          {current < pages ? <Link href={href({ page: current + 1 })}>Next</Link> : <span />}
        </div>
      ) : null}
      {category === "All" ? (
        <nav className="mt-10" aria-label="Shop categories">
          <h2 className="font-serif text-2xl text-forest">Shop by category</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {categoryPages
              .filter((item) => item.category && !item.subcategory)
              .map((item) => (
                <Link key={item.path} href={item.path} className="rounded-full border border-line bg-paper px-3 py-1 text-sm">
                  {item.h1}
                </Link>
              ))}
          </div>
        </nav>
      ) : null}
    </div>
  );
}

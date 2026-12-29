"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ProductCard } from "./ProductCard";
import { bundles, categories, searchCatalog } from "@/lib/catalog";
import { Suspense } from "react";

function ShopBrowserInner() {
  const params = useSearchParams();
  const router = useRouter();
  const initialCategory = params.get("category") || "All";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const options = ["All", ...categories(), ...(bundles.length > 0 ? ["Bundles"] : [])];

  useEffect(() => {
    setCategory(params.get("category") || "All");
  }, [params]);

  function chooseCategory(option: string) {
    setCategory(option);
    const next = new URLSearchParams(params.toString());
    if (option === "All") next.delete("category");
    else next.set("category", option);
    const queryString = next.toString();
    router.replace(queryString ? `/shop?${queryString}` : "/shop", { scroll: false });
  }

  const results = useMemo(() => searchCatalog(query, category), [query, category]);
  const empty = results.products.length === 0 && results.bundles.length === 0;

  return (
    <div className="mt-6">
      <label className="block text-sm font-medium" htmlFor="shop-search">
        Search
      </label>
      <input
        id="shop-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search pads, tape, organizer..."
        className="mt-2 w-full rounded-2xl border border-line bg-paper px-4 py-3"
      />
      <div className="mt-4 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => chooseCategory(option)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm ${
              category === option ? "bg-forest text-paper" : "border border-line bg-paper"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      {empty ? (
        <p className="mt-8 rounded-2xl border border-line bg-paper p-6 text-muted">No products match that search.</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.bundles.map((bundle) => (
            <ProductCard key={bundle.id} item={bundle} />
          ))}
          {results.products.map((product) => (
            <ProductCard key={product.id} item={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export function ShopBrowser() {
  return (
    <Suspense fallback={<p className="mt-6 text-muted">Loading the catalog…</p>}>
      <ShopBrowserInner />
    </Suspense>
  );
}

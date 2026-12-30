"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";

export function AddToCartButton({ id, inStock }: { id: string; inStock: boolean }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  if (!inStock) {
    return <span className="inline-flex min-h-11 items-center rounded-full bg-line px-3 py-2 text-sm text-muted">Out of stock</span>;
  }

  return (
    <button
      type="button"
      className="inline-flex min-h-11 items-center rounded-full bg-forest px-4 py-2 text-sm font-medium text-paper"
      onClick={() => {
        add(id, 1);
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1200);
      }}
    >
      {added ? "Added" : "Add to cart"}
    </button>
  );
}

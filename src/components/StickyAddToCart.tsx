"use client";

import { useEffect, useState } from "react";
import { money } from "@/lib/money";
import { AddToCartButton } from "./AddToCartButton";

export function StickyAddToCart({ id, name, price, inStock }: { id: string; name: string; price: number; inStock: boolean }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(
      ([entry]) => setHidden(Boolean(entry?.isIntersecting)),
      { threshold: 0.01 },
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  if (hidden) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 p-3 backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{name}</p>
          <p className="text-sm text-muted">{money(price)}</p>
        </div>
        <AddToCartButton id={id} inStock={inStock} />
      </div>
    </div>
  );
}

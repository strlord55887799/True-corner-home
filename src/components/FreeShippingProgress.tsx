"use client";

import { money } from "@/lib/money";
import { freeShippingProgress } from "@/lib/shipping-progress";
import { AddToCartButton } from "./AddToCartButton";

export type ShippingSuggestion = {
  id: string;
  name: string;
  price: number;
  inStock: boolean;
};

export function FreeShippingProgress({
  subtotal,
  freeShippingOver,
  suggestions = [],
  compact = false,
}: {
  subtotal: number;
  freeShippingOver: number;
  suggestions?: ShippingSuggestion[];
  compact?: boolean;
}) {
  const { reached, progress, label } = freeShippingProgress(subtotal, freeShippingOver);

  return (
    <div className={compact ? "" : "rounded-2xl border border-line bg-paper p-4"}>
      <p className="text-sm font-medium">{label}</p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div className="h-full rounded-full bg-forest" style={{ width: `${progress}%` }} />
      </div>
      {!compact && !reached && suggestions.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {suggestions.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 text-sm">
              <span>
                {item.name} · {money(item.price)}
              </span>
              <AddToCartButton id={item.id} inStock={item.inStock} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

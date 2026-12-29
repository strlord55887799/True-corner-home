"use client";

import { money } from "@/lib/money";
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
  suggestions,
}: {
  subtotal: number;
  freeShippingOver: number;
  suggestions: ShippingSuggestion[];
}) {
  const gap = Math.max(0, Math.round((freeShippingOver - subtotal) * 100) / 100);
  const progress = Math.min(100, Math.round((subtotal / freeShippingOver) * 100));
  const reached = gap <= 0 && subtotal > 0;

  return (
    <div className="rounded-2xl border border-line bg-paper p-4">
      <p className="text-sm font-medium">
        {reached ? "You've got free shipping" : `You're ${money(gap)} away from free shipping`}
      </p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div className="h-full rounded-full bg-forest" style={{ width: `${progress}%` }} />
      </div>
      {!reached && suggestions.length > 0 ? (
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

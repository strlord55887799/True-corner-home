"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { FreeShippingProgress, type ShippingSuggestion } from "./FreeShippingProgress";
import { money } from "@/lib/money";

type CartItem = {
  id: string;
  name: string;
  price: number;
};

export function MiniCart() {
  const { lines, count, ready } = useCart();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<CartItem[]>([]);
  const [suggestions, setSuggestions] = useState<ShippingSuggestion[]>([]);
  const [freeShippingOver, setFreeShippingOver] = useState(45);

  useEffect(() => {
    if (!open || !ready) return;
    void fetch("/api/cart/lookup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lines }),
    }).then(async (response) => {
      const data = (await response.json()) as {
        items?: CartItem[];
        suggestions?: ShippingSuggestion[];
        freeShippingOver?: number;
      };
      setItems(data.items ?? []);
      setSuggestions(data.suggestions ?? []);
      if (data.freeShippingOver) setFreeShippingOver(data.freeShippingOver);
    });
  }, [open, ready, lines]);

  const byId = new Map(items.map((item) => [item.id, item]));
  const subtotal = lines.reduce((sum, line) => sum + (byId.get(line.id)?.price ?? 0) * line.quantity, 0);

  return (
    <div className="relative">
      <button
        type="button"
        className="rounded-full bg-forest px-3 py-2 text-sm font-medium text-paper"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        Cart{count > 0 ? ` (${count})` : ""}
      </button>
      {open ? (
        <div className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-paper p-3 text-ink shadow-lg">
          {lines.length === 0 ? (
            <p className="text-sm">Your cart is empty.</p>
          ) : (
            <div className="space-y-3">
              <FreeShippingProgress subtotal={subtotal} freeShippingOver={freeShippingOver} suggestions={suggestions} />
              <ul className="space-y-1 text-sm">
                {lines.map((line) => {
                  const item = byId.get(line.id);
                  return (
                    <li key={line.id} className="flex justify-between gap-2">
                      <span className="truncate">
                        {item?.name ?? "Item"} × {line.quantity}
                      </span>
                      <span>{item ? money(item.price * line.quantity) : ""}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          <Link
            href="/cart"
            className="mt-3 block rounded-full bg-forest px-3 py-2 text-center text-sm font-medium text-paper"
            onClick={() => setOpen(false)}
          >
            View cart
          </Link>
        </div>
      ) : null}
    </div>
  );
}

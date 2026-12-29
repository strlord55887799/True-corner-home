"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { money } from "@/lib/money";

type CartItem = {
  id: string;
  name: string;
  price: number;
};

type Upsell = {
  id: string;
  name: string;
  price: number;
};

export function MiniCart() {
  const { lines, count, ready, add } = useCart();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<CartItem[]>([]);
  const [upsells, setUpsells] = useState<Upsell[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !ready) return;
    let cancelled = false;
    setLoading(true);
    void fetch("/api/cart/lookup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lines }),
    })
      .then(async (response) => {
        const data = (await response.json()) as { items?: CartItem[]; upsells?: Upsell[] };
        if (cancelled) return;
        setItems(data.items ?? []);
        setUpsells(data.upsells ?? []);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, ready, lines]);

  const byId = new Map(items.map((item) => [item.id, item]));

  return (
    <div className="relative">
      <button
        type="button"
        className="rounded-full bg-forest px-3 py-2 text-sm font-medium text-paper"
        aria-expanded={open}
        onClick={() =>
          setOpen((value) => {
            const next = !value;
            document.body.dataset.cartOpen = next ? "1" : "";
            return next;
          })
        }
      >
        Cart{count > 0 ? ` (${count})` : ""}
      </button>
      {open ? (
        <div className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-paper p-3 text-ink shadow-lg">
          {lines.length === 0 ? (
            <p className="text-sm">Your cart is empty.</p>
          ) : loading ? (
            <div className="space-y-2" aria-hidden="true">
              <div className="h-4 animate-pulse rounded bg-line" />
              <div className="h-4 animate-pulse rounded bg-line" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-line" />
            </div>
          ) : (
            <div className="space-y-3">
              <ul className="space-y-1 text-sm">
                {lines.map((line) => {
                  const item = byId.get(line.id);
                  if (!item) return null;
                  return (
                    <li key={line.id} className="flex justify-between gap-2">
                      <span className="truncate">
                        {item.name} × {line.quantity}
                      </span>
                      <span>{money(item.price * line.quantity)}</span>
                    </li>
                  );
                })}
              </ul>
              {upsells.length > 0 ? (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted">You may also like</p>
                  <ul className="mt-2 space-y-2">
                    {upsells.map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-2 text-sm">
                        <span className="truncate">
                          {item.name} · {money(item.price)}
                        </span>
                        <button type="button" className="text-forest underline" onClick={() => add(item.id)}>
                          Add
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )}
          <Link
            href="/cart"
            className="mt-3 block rounded-full bg-forest px-3 py-2 text-center text-sm font-medium text-paper"
            onClick={() => {
              document.body.dataset.cartOpen = "";
              setOpen(false);
            }}
          >
            View cart
          </Link>
        </div>
      ) : null}
    </div>
  );
}

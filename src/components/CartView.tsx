"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CartCheckout } from "./CartCheckout";
import { useCart } from "./CartProvider";
import { DiscountHint } from "./DiscountHint";
import { FreeShippingProgress, type ShippingSuggestion } from "./FreeShippingProgress";
import { displayedCartTotals, type CheckoutQuote } from "@/lib/cart-totals";
import { money } from "@/lib/money";

type CartItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  inStock: boolean;
  deliveryEstimate?: string;
};

export function CartView() {
  const { lines, ready, setQuantity, remove } = useCart();
  const [itemsById, setItemsById] = useState<Record<string, CartItem>>({});
  const [suggestions, setSuggestions] = useState<ShippingSuggestion[]>([]);
  const [freeShippingOver, setFreeShippingOver] = useState<number | null>(null);
  const [shippingFlatRate, setShippingFlatRate] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [quote, setQuote] = useState<CheckoutQuote | null>(null);

  const lineKey = useMemo(() => lines.map((line) => `${line.id}:${line.quantity}`).join(","), [lines]);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    void fetch("/api/cart/lookup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lines }),
    })
      .then(async (response) => {
        const data = (await response.json()) as {
          items?: CartItem[];
          suggestions?: ShippingSuggestion[];
          freeShippingOver?: number;
          shippingFlatRate?: number;
        };
        if (cancelled) return;
        const next: Record<string, CartItem> = {};
        for (const item of data.items ?? []) next[item.id] = item;
        setItemsById(next);
        setSuggestions(data.suggestions ?? []);
        if (data.freeShippingOver) setFreeShippingOver(data.freeShippingOver);
        if (data.shippingFlatRate) setShippingFlatRate(data.shippingFlatRate);
        setLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [ready, lineKey, lines]);

  if (!ready || !loaded || freeShippingOver == null || shippingFlatRate == null) {
    return <p className="mt-6 text-muted">Loading cart…</p>;
  }

  const items = lines
    .map((line) => {
      const item = itemsById[line.id];
      return item ? { ...line, item } : null;
    })
    .filter((line) => line !== null);

  const merchandise = items.reduce((sum, line) => sum + line.item.price * line.quantity, 0);
  const totals = displayedCartTotals(merchandise, quote, freeShippingOver, shippingFlatRate);

  if (items.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border border-line bg-paper p-6">
        <p>Your cart is empty.</p>
        <Link href="/shop" className="mt-4 inline-block rounded-full bg-forest px-4 py-2 text-paper">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <FreeShippingProgress subtotal={totals.shippingBasis} freeShippingOver={freeShippingOver} suggestions={suggestions} />
      {items.map((line) => (
        <div key={line.id} className="flex gap-3 rounded-2xl border border-line bg-paper p-3">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
            <Image src={line.item.image} alt="" fill className="object-cover" sizes="80px" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium">{line.item.name}</p>
            <p className="text-sm text-muted">{money(line.item.price)}</p>
            {line.item.deliveryEstimate ? (
              <p className="text-sm text-muted">Typically delivered in {line.item.deliveryEstimate}.</p>
            ) : null}
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                className="h-11 w-11 rounded-full border border-line"
                onClick={() => setQuantity(line.id, line.quantity - 1)}
                aria-label={`Decrease ${line.item.name}`}
              >
                −
              </button>
              <span>{line.quantity}</span>
              <button
                type="button"
                className="h-11 w-11 rounded-full border border-line"
                onClick={() => setQuantity(line.id, line.quantity + 1)}
                aria-label={`Increase ${line.item.name}`}
              >
                +
              </button>
              <button type="button" className="ml-auto inline-flex min-h-11 items-center text-sm text-clay" onClick={() => remove(line.id)}>
                Remove
              </button>
            </div>
          </div>
        </div>
      ))}
      <div className="rounded-2xl border border-line bg-paper p-4">
        <div className="flex justify-between text-sm">
          <span>Subtotal</span>
          <span>{money(totals.subtotal)}</span>
        </div>
        {totals.discount > 0 && totals.discountCode ? (
          <div className="mt-2 flex justify-between text-sm">
            <span>{totals.discountCode}</span>
            <span>-{money(totals.discount)}</span>
          </div>
        ) : null}
        <div className="mt-2 flex justify-between text-sm">
          <span>Shipping</span>
          <span>{totals.shipping === 0 ? "Free" : money(totals.shipping)}</span>
        </div>
        <p className="mt-2 text-xs text-muted">Free shipping on orders of {money(freeShippingOver)} or more after discount.</p>
        {items.some((line) => line.item.deliveryEstimate) && items.some((line) => !line.item.deliveryEstimate) ? (
          <p className="mt-2 text-xs text-muted">Items with different delivery times may arrive separately. Other items are typically delivered in 3–7 business days.</p>
        ) : null}
        <DiscountHint />
        <div className="mt-3 flex justify-between font-medium">
          <span>Total</span>
          <span>{money(totals.total)}</span>
        </div>
        <CartCheckout lines={lines} onQuote={setQuote} />
      </div>
    </div>
  );
}

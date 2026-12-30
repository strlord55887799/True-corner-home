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

const COUPON_KEY = "tch-checkout-coupon";

export function MiniCart() {
  const { lines, count, ready, add } = useCart();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<CartItem[]>([]);
  const [upsells, setUpsells] = useState<Upsell[]>([]);
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [drawerTop, setDrawerTop] = useState(64);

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

  useEffect(() => {
    if (!open) return;
    const header = document.querySelector("header");
    if (header) setDrawerTop(Math.round(header.getBoundingClientRect().bottom));
  }, [open]);

  const byId = new Map(items.map((item) => [item.id, item]));

  function close() {
    document.body.dataset.cartOpen = "";
    setOpen(false);
  }

  async function checkout() {
    let coupon = "";
    try {
      coupon = sessionStorage.getItem(COUPON_KEY) ?? "";
    } catch {
      coupon = "";
    }
    if (coupon.trim().toUpperCase() === "WELCOME10") {
      window.location.href = "/cart";
      return;
    }
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ items: lines, coupon }),
      });
      const data = (await response.json()) as { error?: string; url?: string };
      if (!response.ok || !data.url) throw new Error(data.error || "Checkout failed.");
      window.location.href = data.url;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Checkout failed.");
      setPending(false);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        className="inline-flex min-h-11 items-center rounded-full bg-forest px-3 py-2 text-sm font-medium text-paper"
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
        <div
          className="fixed inset-x-0 top-[var(--drawer-top)] z-50 max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-line bg-paper px-4 py-4 text-ink shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:max-h-none sm:w-80 sm:rounded-2xl sm:border sm:p-3"
          style={{ ["--drawer-top" as string]: `${drawerTop}px` }}
        >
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
              <ul className="space-y-3 text-sm">
                {lines.map((line) => {
                  const item = byId.get(line.id);
                  if (!item) return null;
                  return (
                    <li key={line.id} className="flex items-start justify-between gap-3">
                      <span className="line-clamp-2 min-w-0">
                        {item.name} × {line.quantity}
                      </span>
                      <span className="shrink-0">{money(item.price * line.quantity)}</span>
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
                        <span className="line-clamp-2 min-w-0">
                          {item.name} · {money(item.price)}
                        </span>
                        <button
                          type="button"
                          className="inline-flex min-h-11 shrink-0 items-center text-forest underline"
                          onClick={() => add(item.id)}
                        >
                          Add
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )}
          {error ? <p className="mt-3 text-sm text-clay">{error}</p> : null}
          {lines.length > 0 ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => void checkout()}
              className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-forest px-3 py-2 text-sm font-medium text-paper disabled:opacity-60"
            >
              {pending ? "Starting checkout…" : "Checkout"}
            </button>
          ) : null}
          <Link
            href="/cart"
            className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-full border border-forest px-3 py-2 text-center text-sm font-medium text-forest"
            onClick={close}
          >
            View cart
          </Link>
        </div>
      ) : null}
    </div>
  );
}

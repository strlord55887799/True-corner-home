"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useCart } from "./CartProvider";
import { finishMetaCheckout, trackMetaCart } from "@/lib/meta-pixel";
import { FreeShippingProgress } from "./FreeShippingProgress";
import { displayedCartTotals, type CheckoutQuote } from "@/lib/cart-totals";
import { money } from "@/lib/money";

type CartItem = {
  id: string;
  name: string;
  price: number;
  deliveryEstimate?: string;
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
  const [mounted, setMounted] = useState(false);
  const [desktopPos, setDesktopPos] = useState<{ top: number; right: number } | null>(null);
  const [quote, setQuote] = useState<CheckoutQuote | null>(null);
  const [freeShippingOver, setFreeShippingOver] = useState<number | null>(null);
  const [shippingFlatRate, setShippingFlatRate] = useState<number | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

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
        const data = (await response.json()) as {
          items?: CartItem[];
          upsells?: Upsell[];
          freeShippingOver?: number;
          shippingFlatRate?: number;
        };
        if (cancelled) return;
        setItems(data.items ?? []);
        setUpsells(data.upsells ?? []);
        if (data.freeShippingOver) setFreeShippingOver(data.freeShippingOver);
        if (data.shippingFlatRate) setShippingFlatRate(data.shippingFlatRate);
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
    if (!open || !ready || lines.length === 0) {
      setQuote(null);
      return;
    }
    let coupon = "";
    try {
      coupon = sessionStorage.getItem(COUPON_KEY) ?? "";
    } catch {
      coupon = "";
    }
    if (!coupon.trim()) {
      setQuote(null);
      return;
    }
    let cancelled = false;
    void fetch("/api/checkout/quote", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items: lines, coupon }),
    })
      .then(async (response) => {
        const data = (await response.json()) as CheckoutQuote & { error?: string };
        if (cancelled) return;
        setQuote(response.ok ? data : null);
      })
      .catch(() => {
        if (!cancelled) setQuote(null);
      });
    return () => {
      cancelled = true;
    };
  }, [open, ready, lines]);

  useEffect(() => {
    if (!open) return;
    function place() {
      const button = buttonRef.current;
      if (!button || window.innerWidth < 640) {
        setDesktopPos(null);
        return;
      }
      const rect = button.getBoundingClientRect();
      setDesktopPos({
        top: Math.round(rect.bottom + 8),
        right: Math.round(window.innerWidth - rect.right),
      });
    }
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    if (window.innerWidth < 640) document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const byId = new Map(items.map((item) => [item.id, item]));
  const merchandise = lines.reduce((sum, line) => sum + (byId.get(line.id)?.price ?? 0) * line.quantity, 0);
  const totals =
    freeShippingOver != null && shippingFlatRate != null
      ? displayedCartTotals(merchandise, quote, freeShippingOver, shippingFlatRate)
      : null;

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
      const metaCheckout = trackMetaCart("InitiateCheckout", lines);
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ items: lines, coupon }),
      });
      const data = (await response.json()) as { error?: string; url?: string };
      if (!response.ok || !data.url) throw new Error(data.error || "Checkout failed.");
      await finishMetaCheckout(metaCheckout);
      window.location.href = data.url;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Checkout failed.");
      setPending(false);
    }
  }

  const drawer =
    open && mounted
      ? createPortal(
          <>
            <button
              type="button"
              aria-label="Close cart"
              className="fixed inset-0 z-50 bg-ink/40 sm:bg-transparent"
              onClick={close}
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Cart"
              className="fixed inset-x-0 top-0 z-50 flex h-dvh flex-col overflow-y-auto border-b border-line bg-paper px-4 py-4 text-ink shadow-lg sm:inset-x-auto sm:h-auto sm:max-h-[calc(100vh-5rem)] sm:w-80 sm:rounded-2xl sm:border sm:p-3"
              style={desktopPos ? { top: desktopPos.top, right: desktopPos.right } : undefined}
            >
              <div className="mb-3 flex items-center justify-between gap-3 sm:hidden">
                <p className="font-medium">Cart</p>
                <button
                  type="button"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center px-3 text-sm text-forest"
                  onClick={close}
                >
                  Close
                </button>
              </div>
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
                          <span className="min-w-0">
                            <span className="line-clamp-2">{item.name} × {line.quantity}</span>
                            {item.deliveryEstimate ? (
                              <span className="block text-xs text-muted">Typically delivered in {item.deliveryEstimate}.</span>
                            ) : null}
                          </span>
                          <span className="shrink-0">{money(item.price * line.quantity)}</span>
                        </li>
                      );
                    })}
                  </ul>
                  {totals && freeShippingOver != null ? (
                    <FreeShippingProgress
                      compact
                      subtotal={totals.shippingBasis}
                      freeShippingOver={freeShippingOver}
                    />
                  ) : null}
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
                              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center px-3 text-forest underline"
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
          </>,
          document.body,
        )
      : null;

  return (
    <div className="relative">
      <button
        ref={buttonRef}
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
      {drawer}
    </div>
  );
}

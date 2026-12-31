"use client";

import { useEffect, useRef, useState } from "react";
import { finishMetaCheckout, trackMetaCart } from "@/lib/meta-pixel";
import type { CheckoutQuote } from "@/lib/cart-totals";
import type { CartLine } from "./CartProvider";

const COUPON_KEY = "tch-checkout-coupon";

export function CartCheckout({
  lines,
  onQuote,
}: {
  lines: CartLine[];
  onQuote: (quote: CheckoutQuote | null) => void;
}) {
  const [coupon, setCoupon] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const applied = useRef<{ coupon: string; email: string } | null>(null);
  const onQuoteRef = useRef(onQuote);
  const linesRef = useRef(lines);
  onQuoteRef.current = onQuote;
  linesRef.current = lines;

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(COUPON_KEY);
      if (saved) setCoupon(saved);
    } catch {
      // Checkout can still accept a typed code.
    }
  }, []);

  const lineKey = lines.map((line) => `${line.id}:${line.quantity}`).join(",");

  useEffect(() => {
    const current = applied.current;
    if (!current) return;
    let cancelled = false;
    void quoteCart(linesRef.current, current.coupon, current.email).then((result) => {
      if (cancelled) return;
      if (!result.ok) {
        applied.current = null;
        onQuoteRef.current(null);
        setError(result.error);
        setMessage("");
        return;
      }
      onQuoteRef.current(result.quote);
      setMessage(result.quote.message || (result.quote.discount ? "Code applied." : "Code checked."));
      setError("");
    });
    return () => {
      cancelled = true;
    };
  }, [lineKey]);

  async function applyCode() {
    setError("");
    setMessage("");
    const result = await quoteCart(lines, coupon, email);
    if (!result.ok) {
      applied.current = null;
      onQuote(null);
      setError(result.error);
      return;
    }
    const normalized = coupon.trim().toUpperCase();
    applied.current = { coupon: normalized, email };
    try {
      sessionStorage.setItem(COUPON_KEY, normalized);
    } catch {
      // The checkout request still sends the typed code.
    }
    onQuote(result.quote);
    setMessage(result.quote.message || (result.quote.discount ? "Code applied." : "Code checked."));
  }

  async function checkout() {
    setPending(true);
    setError("");
    try {
      const metaCheckout = trackMetaCart("InitiateCheckout", lines);
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ items: lines, coupon, email }),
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

  return (
    <div className="mt-4">
      <label className="block text-sm" htmlFor="cart-coupon">
        Promo code
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="cart-coupon"
          value={coupon}
          onChange={(event) => {
            setCoupon(event.target.value);
            if (applied.current) {
              applied.current = null;
              onQuote(null);
              setMessage("");
            }
          }}
          className="w-full rounded-full border border-line px-3 py-2 text-sm"
        />
        <button type="button" className="inline-flex min-h-11 items-center rounded-full border border-forest px-3 py-2 text-sm text-forest" onClick={() => void applyCode()}>
          Apply
        </button>
      </div>
      <p className="mt-2 text-xs text-muted">This code doesn&apos;t apply to bundles or sale-priced items.</p>
      {coupon.trim().toUpperCase() === "WELCOME10" ? (
        <label className="mt-3 block text-sm">
          Email for WELCOME10
          <input
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (applied.current) {
                applied.current = null;
                onQuote(null);
                setMessage("");
              }
            }}
            className="mt-1 w-full rounded-full border border-line px-3 py-2 text-sm"
          />
        </label>
      ) : null}
      {message ? <p className="mt-2 text-sm text-muted">{message}</p> : null}
      {error ? <p className="mt-2 text-sm text-clay">{error}</p> : null}
      <button
        type="button"
        disabled={pending || lines.length === 0}
        onClick={() => void checkout()}
        className="mt-4 block w-full rounded-full bg-forest px-4 py-3 text-center font-medium text-paper disabled:opacity-60"
      >
        {pending ? "Starting checkout…" : "Checkout"}
      </button>
    </div>
  );
}

async function quoteCart(
  lines: CartLine[],
  coupon: string,
  email: string,
): Promise<{ ok: true; quote: CheckoutQuote } | { ok: false; error: string }> {
  const response = await fetch("/api/checkout/quote", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ items: lines, coupon, email }),
  });
  const data = (await response.json()) as CheckoutQuote & { error?: string };
  if (!response.ok) {
    return { ok: false, error: data.error || "That code could not be applied." };
  }
  return {
    ok: true,
    quote: {
      subtotal: data.subtotal,
      discount: data.discount,
      discountCode: data.discountCode,
      shipping: data.shipping,
      total: data.total,
      message: data.message,
    },
  };
}

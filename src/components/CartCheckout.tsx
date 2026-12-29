"use client";

import { useEffect, useState } from "react";
import type { CartLine } from "./CartProvider";

const COUPON_KEY = "tch-checkout-coupon";

export function CartCheckout({ lines }: { lines: CartLine[] }) {
  const [coupon, setCoupon] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(COUPON_KEY);
      if (saved) setCoupon(saved);
    } catch {
      // Checkout can still accept a typed code.
    }
  }, []);

  async function applyCode() {
    setError("");
    setMessage("");
    const response = await fetch("/api/checkout/quote", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items: lines, coupon, email }),
    });
    const data = (await response.json()) as { error?: string; message?: string; discount?: number };
    if (!response.ok) {
      setError(data.error || "That code could not be applied.");
      return;
    }
    try {
      sessionStorage.setItem(COUPON_KEY, coupon.trim().toUpperCase());
    } catch {
      // The checkout request still sends the typed code.
    }
    setMessage(data.message || (data.discount ? "Code applied." : "Code checked."));
  }

  async function checkout() {
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ items: lines, coupon, email }),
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
    <div className="mt-4">
      <label className="block text-sm" htmlFor="cart-coupon">
        Promo code
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="cart-coupon"
          value={coupon}
          onChange={(event) => setCoupon(event.target.value)}
          className="w-full rounded-full border border-line px-3 py-2 text-sm"
        />
        <button type="button" className="rounded-full border border-forest px-3 py-2 text-sm text-forest" onClick={() => void applyCode()}>
          Apply
        </button>
      </div>
      <p className="mt-2 text-xs text-muted">Doesn&apos;t apply to bundles or sale-priced items.</p>
      {coupon.trim().toUpperCase() === "WELCOME10" ? (
        <label className="mt-3 block text-sm">
          Email for WELCOME10
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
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

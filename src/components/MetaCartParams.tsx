"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { parseMetaProducts } from "@/lib/feed-ids";

const COUPON_KEY = "tch-checkout-coupon";

export function MetaCartParams() {
  const { ready, replace } = useCart();
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has("products")) return;

    replace(parseMetaProducts(params.get("products") ?? ""));
    const coupon = (params.get("coupon") ?? "").trim();
    window.history.replaceState({}, "", "/cart");

    if (!coupon) return;
    const normalized = coupon.toUpperCase();
    if (normalized !== "WELCOME10" && normalized !== "JAN10") {
      setMessage("That discount code is not valid.");
      return;
    }
    try {
      sessionStorage.setItem(COUPON_KEY, normalized);
    } catch {
      // Checkout can still accept a typed code if storage is blocked.
    }

    void fetch("/api/checkout/quote", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items: parseMetaProducts(params.get("products") ?? ""), coupon: normalized }),
    }).then(async (response) => {
      const data = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) {
        setMessage(data.error || "That discount code is not valid.");
      } else if (data.message) {
        setMessage(data.message);
      } else {
        setMessage(`Discount code ${normalized} will be applied at checkout.`);
      }
    });
  }, [ready, replace]);

  if (!message) return null;
  return <p className="mt-4 text-sm text-muted">{message}</p>;
}

"use client";

import { useEffect } from "react";

type PurchaseItem = {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
};

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function PurchaseTracker({
  orderId,
  value,
  items,
  paid,
}: {
  orderId: string;
  value: number;
  items: PurchaseItem[];
  paid: boolean;
}) {
  useEffect(() => {
    if (!paid) return;
    const adsId = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID?.trim() ?? "";
    const label = process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL?.trim() ?? "";
    const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim() ?? "";
    const adsReady = /^AW-\d+$/.test(adsId) && label !== "";
    const gaReady = /^G-[A-Z0-9]+$/.test(gaId);
    if (!adsReady && !gaReady) return;

    const key = `tch-purchase-${orderId}`;
    if (window.localStorage.getItem(key)) return;

    const fire = () => {
      if (typeof window.gtag !== "function") return false;
      if (window.localStorage.getItem(key)) return true;
      if (adsReady) {
        window.gtag("event", "conversion", {
          send_to: `${adsId}/${label}`,
          value,
          currency: "USD",
          transaction_id: orderId,
        });
      }
      if (gaReady) {
        window.gtag("event", "purchase", {
          transaction_id: orderId,
          value,
          currency: "USD",
          items,
        });
      }
      window.localStorage.setItem(key, "1");
      return true;
    };

    if (fire()) return;
    const timer = window.setInterval(() => {
      if (fire()) window.clearInterval(timer);
    }, 250);
    const stop = window.setTimeout(() => window.clearInterval(timer), 8000);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(stop);
    };
  }, [orderId, value, items, paid]);

  return null;
}

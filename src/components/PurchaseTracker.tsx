"use client";

import { useEffect } from "react";
import { META_PIXEL_ID, sendMetaEvent, type MetaItem } from "@/lib/meta-pixel";

const sentMetaPurchases = new Set<string>();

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
  metaItems,
}: {
  orderId: string;
  value: number;
  items: PurchaseItem[];
  paid: boolean;
  metaItems?: MetaItem[];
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

  useEffect(() => {
    if (!paid || !META_PIXEL_ID || !orderId || !metaItems?.length) return;
    const key = `tch-purchase-meta-${orderId}`;
    const fire = () => {
      if (sentMetaPurchases.has(key)) return;
      try {
        if (window.localStorage.getItem(key)) return;
      } catch {
        // Fall back to the in-memory record for this page.
      }
      if (!sendMetaEvent("Purchase", metaItems, { value, orderId })) return;
      sentMetaPurchases.add(key);
      try {
        window.localStorage.setItem(key, "1");
      } catch {
        // The in-memory record still prevents duplicates on this page.
      }
    };
    if (navigator.locks) {
      void navigator.locks.request(key, () => { fire(); }).catch(() => {
        // Tracking must never interrupt the confirmation page.
      });
    } else {
      fire();
    }
  }, [orderId, value, metaItems, paid]);

  return null;
}

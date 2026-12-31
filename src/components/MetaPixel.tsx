"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { seedMetaItem, sendMetaEvent, trackMetaPageView } from "@/lib/meta-pixel";

let lastPath: string | null = null;

export function MetaPixel() {
  const pathname = usePathname();
  useEffect(() => {
    if (lastPath === pathname) return;
    lastPath = pathname;
    trackMetaPageView();
  }, [pathname]);
  return null;
}

let lastView: { key: string; at: number } | null = null;

export function MetaViewContent({ catalogId, id, name, price }: { catalogId: string; id: string; name: string; price: number }) {
  useEffect(() => {
    seedMetaItem(catalogId, { id, name, price });
    // Avoid duplicate events when React repeats effects during development.
    const key = window.location.pathname + ":" + id;
    const now = Date.now();
    if (process.env.NODE_ENV !== "production" && lastView?.key === key && now - lastView.at < 1000) return;
    lastView = { key, at: now };
    sendMetaEvent("ViewContent", [{ id, name, price, quantity: 1 }]);
  }, [catalogId, id, name, price]);
  return null;
}

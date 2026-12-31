"use client";

export type MetaItem = { id: string; name?: string; price: number; quantity: number };
type CartInput = { id: string; quantity: number };
type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (this: unknown, ...args: unknown[]) => void;
  disablePushState?: boolean;
  queue?: unknown[];
  push?: unknown;
  loaded?: boolean;
  version?: string;
};
type PixelWindow = Window & { fbq?: Fbq; _fbq?: Fbq };

const rawId = (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "").trim();
export const META_PIXEL_ID = /^\d+$/.test(rawId) ? rawId : "";

let initialized = false;
const cache = new Map<string, Omit<MetaItem, "quantity">>();
const round = (n: number) => Math.round(n * 100) / 100;

function privatePage(): boolean {
  const p = window.location.pathname;
  return p === "/orders" || p.startsWith("/orders/") || p === "/owner" || p.startsWith("/owner/");
}

export function initMetaPixel(): boolean {
  if (typeof window === "undefined" || !META_PIXEL_ID || privatePage()) return false;
  try {
    const w = window as PixelWindow;
    if (initialized && w.fbq) return true;
    if (!w.fbq) {
      let pageViews = 0;
      const fbq: Fbq = function (...args: unknown[]) {
        let repeatedPageView = false;
        if (args[0] === "track" && args[1] === "PageView") {
          repeatedPageView = pageViews > 0;
          pageViews++;
        }
        if (fbq.callMethod) {
          if (repeatedPageView) {
            // Meta otherwise drops standard PageView events after the first page.
            fbq.callMethod.call({ allowDuplicatePageViews: true }, ...args);
          } else {
            fbq.callMethod(...args);
          }
        } else if (repeatedPageView) {
          // Meta also accepts this standard per-pixel event before its library loads.
          fbq.queue!.push(["trackSingle", META_PIXEL_ID, "PageView"]);
        } else {
          fbq.queue!.push(args);
        }
      };
      // Meta otherwise sends its own PageView through trackCustom on route changes.
      fbq.disablePushState = true;
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = "2.0";
      fbq.queue = [];
      w.fbq = fbq;
      if (!w._fbq) w._fbq = fbq;
      const script = document.createElement("script");
      script.id = "tch-meta-pixel";
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(script);
    }
    // Send only the explicit events; don't collect page text or form fields.
    w.fbq!("set", "autoConfig", false, META_PIXEL_ID);
    w.fbq!("init", META_PIXEL_ID);
    initialized = true;
    return true;
  } catch {
    return false;
  }
}

export function trackMetaPageView() {
  try {
    if (!initMetaPixel()) return;
    (window as PixelWindow).fbq!("track", "PageView");
  } catch {
    // Tracking must never interrupt shopping.
  }
}

export function seedMetaItem(catalogId: string, item: Omit<MetaItem, "quantity">) {
  if (META_PIXEL_ID) cache.set(catalogId, item);
}

export function sendMetaEvent(
  event: "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase",
  items: MetaItem[],
  options: { value?: number; orderId?: string } = {},
): boolean {
  try {
    if (!items.length || !initMetaPixel()) return false;
    const value = round(options.value ?? items.reduce((sum, i) => sum + i.price * i.quantity, 0));
    const data: Record<string, unknown> = {
      content_ids: Array.from(new Set(items.map((i) => i.id))),
      content_type: "product",
      contents: items.map((i) => ({ id: i.id, quantity: i.quantity, item_price: round(i.price) })),
      num_items: items.reduce((sum, i) => sum + i.quantity, 0),
      value,
      currency: "USD",
    };
    if (event === "ViewContent" && items[0].name) data.content_name = items[0].name;
    const fbq = (window as PixelWindow).fbq!;
    if (event === "Purchase" && options.orderId) {
      fbq("track", event, data, { eventID: "purchase_" + options.orderId });
    } else {
      fbq("track", event, data);
    }
    return true;
  } catch {
    return false;
  }
}

async function resolveItems(lines: CartInput[]): Promise<MetaItem[]> {
  const missing = Array.from(new Set(lines.map((l) => l.id))).filter((id) => !cache.has(id));
  if (missing.length) {
    const response = await fetch("/api/cart/meta", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ids: missing.slice(0, 40) }),
      keepalive: true,
    });
    if (!response.ok) return [];
    const data = (await response.json()) as { items?: Record<string, Omit<MetaItem, "quantity">> };
    for (const [id, item] of Object.entries(data.items ?? {})) cache.set(id, item);
  }
  return lines.flatMap((line) => {
    const item = cache.get(line.id);
    return item ? [{ ...item, quantity: line.quantity }] : [];
  });
}

export async function trackMetaCart(event: "AddToCart" | "InitiateCheckout", lines: CartInput[]): Promise<void> {
  if (!META_PIXEL_ID || typeof window === "undefined" || !lines.length) return;
  try {
    const items = await resolveItems(lines);
    // Never send a partial cart if any item could not be mapped to the catalog.
    if (items.length !== lines.length) return;
    sendMetaEvent(event, items);
  } catch {
    // Tracking must never interrupt shopping.
  }
}

export async function finishMetaCheckout(pending: Promise<void>): Promise<void> {
  if (!META_PIXEL_ID) return;
  await Promise.race([pending, new Promise<void>((resolve) => window.setTimeout(resolve, 500))]);
}

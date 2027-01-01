import { sql as query } from "@/lib/db";
import { getBundle, getProduct } from "@/lib/catalog";
import { getOwner } from "@/lib/owner";

export const storeName = "True Corner Home";
export const canonicalOrigin = "https://truecornerhome.com";

export function sql<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  return query<T>(text, params);
}

export type ReviewProduct = { id: string; name: string; path: string; image?: string; description?: string };

export function reviewProduct(key: string, kind?: "product" | "bundle"): ReviewProduct | null {
  if (kind !== "bundle") {
    const p = getProduct(key);
    if (p) return { id: p.id, name: p.name, path: `/product/${encodeURIComponent(p.id)}`, image: p.image, description: p.description };
  }
  if (kind !== "product") {
    const b = getBundle(key);
    if (b) return { id: "bundle:" + b.id, name: b.name, path: `/bundle/${encodeURIComponent(b.id)}`, image: b.image };
  }
  return null;
}

type Line = { id?: string; kind?: string; components?: { id?: string }[] };

/** Requires both the order ID and the checkout email, and the reviewed item must be in that live paid order. */
export async function findEligibleOrder(orderId: string, email: string, product: ReviewProduct): Promise<string | null> {
  const rows = await sql<{ id: string; items: Line[] | string }>(
    `select id, items from orders
      where id = $1 and lower(trim(customer_email)) = $2
        and status = 'paid' and payment_mode = 'stripe'
        and stripe_session_id like 'cs_live_%'
      limit 1`,
    [orderId, email],
  );
  const order = rows[0];
  if (!order) return null;
  const lines: Line[] = typeof order.items === "string" ? JSON.parse(order.items) : order.items;
  if (!Array.isArray(lines)) return null;
  const matches = lines.some((line) => {
    if (!line) return false;
    if (line.kind === "bundle") {
      if (product.id === "bundle:" + line.id) return true;
      const ids = line.components?.length
        ? line.components.map((c) => c.id)
        : (getBundle(String(line.id))?.productIds ?? []);
      return !product.id.startsWith("bundle:") && ids.includes(product.id);
    }
    return line.id === product.id;
  });
  return matches ? order.id : null;
}


export function reviewProductByStoredId(id: string): ReviewProduct | null {
  return id.startsWith("bundle:") ? reviewProduct(id.slice(7), "bundle") : reviewProduct(id, "product");
}

export async function isReviewModerator(request: Request | Headers): Promise<boolean> {
  return (await getOwner(request)) !== null;
}


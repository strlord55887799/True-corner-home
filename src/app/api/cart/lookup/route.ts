import { cartCategoryUpsells, cartItemView, gapCloserProducts, store } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json()) as { lines?: { id?: string; quantity?: number }[] };
  const lines = (body.lines ?? [])
    .filter((line) => typeof line.id === "string")
    .slice(0, 40)
    .map((line) => ({ id: line.id as string, quantity: Math.min(20, Math.max(1, Math.floor(Number(line.quantity) || 1))) }));
  const ids = [...new Set(lines.map((line) => line.id))];
  const items = ids.map((id) => cartItemView(id)).filter((item) => item !== undefined);
  const prices = new Map(items.map((item) => [item.id, item.price]));
  const subtotal = lines.reduce((sum, line) => sum + (prices.get(line.id) ?? 0) * line.quantity, 0);
  const gap = Math.max(0, Math.round((store.freeShippingOver - subtotal) * 100) / 100);
  return Response.json({
    items,
    suggestions: gap > 0 ? gapCloserProducts(ids, gap, 4) : [],
    upsells: cartCategoryUpsells(ids, 3),
    freeShippingOver: store.freeShippingOver,
    shippingFlatRate: store.shippingFlatRate,
  });
}

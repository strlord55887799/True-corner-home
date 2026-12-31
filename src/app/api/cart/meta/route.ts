import { getSellable } from "@/lib/catalog";
import { feedId } from "@/lib/feed-ids";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { ids?: unknown };
    if (!Array.isArray(body.ids)) return Response.json({ items: {} }, { status: 400 });
    const items: Record<string, { id: string; name: string; price: number }> = {};
    for (const id of body.ids.slice(0, 40)) {
      if (typeof id !== "string") continue;
      const item = getSellable(id);
      if (item) items[id] = { id: feedId(item.id), name: item.name, price: item.price };
    }
    return Response.json({ items });
  } catch {
    return Response.json({ items: {} }, { status: 400 });
  }
}

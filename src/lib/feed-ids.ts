import feedIds from "../../data/feed-ids.json" with { type: "json" };

const ids = feedIds as Record<string, string>;

const catalogIds = new Map(Object.entries(ids).map(([catalogId, id]) => [id, catalogId]));

export function feedId(catalogId: string): string {
  const id = ids[catalogId];
  if (!id) throw new Error(`Missing feed id for ${catalogId}`);
  if (id.length > 50) throw new Error(`Feed id is too long for ${catalogId}`);
  return id;
}

export function catalogIdForFeedId(id: string): string | undefined {
  return catalogIds.get(id);
}

export function parseMetaProducts(value: string): { id: string; quantity: number }[] {
  const lines = new Map<string, number>();
  for (const part of value.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const split = trimmed.lastIndexOf(":");
    if (split <= 0) continue;
    const feed = trimmed.slice(0, split).trim();
    const quantity = Number(trimmed.slice(split + 1));
    const catalogId = catalogIdForFeedId(feed);
    if (!catalogId || !Number.isFinite(quantity) || quantity < 1) continue;
    lines.set(catalogId, Math.min(20, Math.max(1, Math.floor(quantity))));
  }
  return [...lines.entries()].map(([id, quantity]) => ({ id, quantity }));
}

export function optionalFeedId(catalogId: string): string | undefined {
  return Object.prototype.hasOwnProperty.call(ids, catalogId) ? ids[catalogId] : undefined;
}

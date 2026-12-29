import feedIds from "../../data/feed-ids.json";

const ids = feedIds as Record<string, string>;

export function feedId(catalogId: string): string {
  const id = ids[catalogId];
  if (!id) throw new Error(`Missing feed id for ${catalogId}`);
  if (id.length > 50) throw new Error(`Feed id is too long for ${catalogId}`);
  return id;
}

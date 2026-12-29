export const SHOP_PAGE_SIZE = 24;

export function shopPageCount(itemCount: number): number {
  return Math.max(1, Math.ceil(itemCount / SHOP_PAGE_SIZE));
}

export function shopPagePath(path: string, page: number, query = ""): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `${path}?${search}` : path;
}

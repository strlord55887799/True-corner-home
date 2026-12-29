import { categoryPath } from "./category-seo";

export const CANONICAL_ORIGIN = "https://truecornerhome.com";

export type RedirectInput = {
  pathname: string;
  search: string;
  hostname: string;
  headers: {
    host?: string | null;
    forwardedHost?: string | null;
    originalHost?: string | null;
    forwarded?: string | null;
  };
  grokBuild: boolean;
};

function hostTokens(value: string | null | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .flatMap((part) => part.split(";"))
    .map((part) => part.trim().replace(/^host=/i, "").replace(/^"|"$/g, ""))
    .map((part) => part.split(":")[0]?.trim().toLowerCase() ?? "")
    .filter(Boolean);
}

export function requestHostSignals(input: RedirectInput): string[] {
  return [
    ...hostTokens(input.headers.host),
    ...hostTokens(input.headers.forwardedHost),
    ...hostTokens(input.headers.originalHost),
    ...hostTokens(input.headers.forwarded),
    ...hostTokens(input.hostname),
  ];
}

export function isGrokBuildHost(input: RedirectInput): boolean {
  return input.grokBuild || requestHostSignals(input).some((host) => host.includes("apps.grok.bot"));
}

function isLocalOrPreviewHost(host: string): boolean {
  return host === "localhost" || host === "127.0.0.1" || host.endsWith(".vercel.app");
}

export function categoryRedirectPath(pathname: string, search: string): string | null {
  if (pathname === "/shop/tools" || pathname.startsWith("/shop/tools/")) {
    const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
    const query = params.toString();
    return query ? `/shop/hardware-tools?${query}` : "/shop/hardware-tools";
  }
  if (pathname !== "/shop") return null;
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const category = params.get("category");
  if (!category) return null;
  const path = categoryPath(category, params.get("subcategory"));
  if (path === "/shop" && category !== "All") return null;
  params.delete("category");
  params.delete("subcategory");
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

export function legacyRedirectLocation(input: RedirectInput): string | null {
  const pathAndQuery = `${input.pathname}${input.search}`;
  if (isGrokBuildHost(input)) {
    return `${CANONICAL_ORIGIN}${pathAndQuery}`;
  }

  const primary = requestHostSignals({
    ...input,
    headers: {
      host: input.headers.forwardedHost || input.headers.host,
    },
    hostname: "",
  })[0] ?? "";

  if (primary === "truecornerhome.com" || isLocalOrPreviewHost(primary)) {
    const categoryPathname = categoryRedirectPath(input.pathname, input.search);
    return categoryPathname;
  }

  if (!primary) return null;
  return `${CANONICAL_ORIGIN}${pathAndQuery}`;
}

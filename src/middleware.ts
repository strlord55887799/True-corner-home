import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { categoryPath } from "@/lib/category-seo";

const CANONICAL_ORIGIN = "https://truecornerhome.com";

function requestHost(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-host") || request.headers.get("host") || "";
  return forwarded.split(",")[0]?.trim().split(":")[0]?.toLowerCase() ?? "";
}

function staysOnThisHost(host: string): boolean {
  return host === "truecornerhome.com" || host === "localhost" || host === "127.0.0.1" || host.endsWith(".vercel.app");
}

function categoryRedirectPath(request: NextRequest): string | null {
  if (request.nextUrl.pathname !== "/shop") return null;
  const category = request.nextUrl.searchParams.get("category");
  if (!category) return null;
  const subcategory = request.nextUrl.searchParams.get("subcategory");
  const path = categoryPath(category, subcategory);
  if (path === "/shop" && category !== "All") return null;
  const next = new URLSearchParams(request.nextUrl.searchParams);
  next.delete("category");
  next.delete("subcategory");
  const query = next.toString();
  return query ? `${path}?${query}` : path;
}

export function middleware(request: NextRequest) {
  const host = requestHost(request);
  const categoryPathname = categoryRedirectPath(request);

  if (!staysOnThisHost(host)) {
    const path = categoryPathname ?? `${request.nextUrl.pathname}${request.nextUrl.search}`;
    return NextResponse.redirect(new URL(path, CANONICAL_ORIGIN), 301);
  }

  if (categoryPathname) {
    return NextResponse.redirect(new URL(categoryPathname, request.url), 301);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/:path*"],
};

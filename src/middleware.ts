import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const CANONICAL_ORIGIN = "https://truecornerhome.com";

function requestHost(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-host") || request.headers.get("host") || "";
  return forwarded.split(",")[0]?.trim().split(":")[0]?.toLowerCase() ?? "";
}

export function middleware(request: NextRequest) {
  const host = requestHost(request);
  if (
    host === "truecornerhome.com" ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".vercel.app")
  ) {
    return NextResponse.next();
  }

  const destination = new URL(request.nextUrl.pathname + request.nextUrl.search, CANONICAL_ORIGIN);
  return NextResponse.redirect(destination, 301);
}

export const config = {
  matcher: ["/:path*"],
};

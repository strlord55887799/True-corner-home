import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { legacyRedirectLocation } from "@/lib/legacy-redirect";

function grokBuildRuntime(): boolean {
  return Boolean(
    process.env.CURSOR_APP_ID?.trim() ||
      process.env.CURSOR_APP_IDENTITY_ISSUER?.trim() ||
      process.env.CURSOR_APP_DB_INSTALLATION_ID?.trim(),
  );
}

export function middleware(request: NextRequest) {
  const location = legacyRedirectLocation({
    pathname: request.nextUrl.pathname,
    search: request.nextUrl.search,
    hostname: request.nextUrl.hostname,
    headers: {
      host: request.headers.get("host"),
      forwardedHost: request.headers.get("x-forwarded-host"),
      originalHost: request.headers.get("x-original-host"),
      forwarded: request.headers.get("forwarded"),
    },
    grokBuild: grokBuildRuntime(),
  });

  if (!location) return NextResponse.next();
  const destination = location.startsWith("http") ? location : new URL(location, request.url);
  return NextResponse.redirect(destination, 301);
}

export const config = {
  matcher: ["/:path*"],
};

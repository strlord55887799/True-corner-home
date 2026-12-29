import { allowRequest } from "@/lib/rate-limit";
import { grokIdentityEnabled, OWNER_COOKIE, ownerCookieValue, passwordsMatch } from "@/lib/owner";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (grokIdentityEnabled()) {
    return Response.json({ error: "This deployment uses Grok Build sign-in." }, { status: 400 });
  }
  if (!(await allowRequest("owner-login:global", 8, 10 * 60 * 1000))) {
    return Response.json({ error: "Please wait a few minutes and try again." }, { status: 429 });
  }

  const password = process.env.OWNER_PASSWORD?.trim() ?? "";
  const secret = process.env.SESSION_SECRET?.trim() ?? "";
  if (password === "" || secret === "") {
    return Response.json({ error: "Owner login is not configured." }, { status: 503 });
  }

  const body = (await request.json()) as { password?: string };
  if (!passwordsMatch(String(body.password ?? ""), password)) {
    return Response.json({ error: "That password is not correct." }, { status: 401 });
  }

  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const response = Response.json({ ok: true });
  response.headers.append(
    "set-cookie",
    `${OWNER_COOKIE}=${encodeURIComponent(ownerCookieValue(secret, expiresAt))}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`,
  );
  return response;
}

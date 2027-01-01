import { createHmac, timingSafeEqual } from "node:crypto";
import { canonicalOrigin, sql } from "@/lib/review-store";

const key = () => {
  const secret = process.env.REVIEW_UNSUBSCRIBE_SECRET?.trim() ?? "";
  if (secret.length < 32) throw new Error("REVIEW_UNSUBSCRIBE_SECRET must be at least 32 characters.");
  return secret;
};

function sign(orderId: string, email: string): string {
  return createHmac("sha256", key())
    .update(canonicalOrigin + "\n" + orderId + "\n" + email.trim().toLowerCase())
    .digest("hex");
}

export function reviewUnsubscribeUrl(orderId: string, email: string): string {
  const url = new URL("/api/reviews/unsubscribe", canonicalOrigin);
  url.searchParams.set("order", orderId);
  url.searchParams.set("token", sign(orderId, email));
  return url.toString();
}

export async function unsubscribeEmailForRequest(request: Request): Promise<string | null> {
  const url = new URL(request.url);
  const orderId = url.searchParams.get("order") ?? "";
  const token = url.searchParams.get("token") ?? "";
  if (!orderId || orderId.length > 255 || !/^[0-9a-f]{64}$/.test(token)) return null;
  const query = canonicalOrigin.includes("truecornerhome.com")
    ? "select customer_email as email from orders where id = $1"
    : "select email from orders where session_id = $1";
  const rows = await sql<{ email: string | null }>(query, [orderId]);
  const email = rows[0]?.email?.trim().toLowerCase();
  if (!email) return null;
  const expected = Buffer.from(sign(orderId, email), "hex");
  return timingSafeEqual(expected, Buffer.from(token, "hex")) ? email : null;
}

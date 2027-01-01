import { isReviewModerator, sql } from "@/lib/review-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const missing = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  if (!/^[0-9a-f-]{36}$/i.test(id)) return missing();
  try {
    const rows = await sql<{ jpeg_base64: string; status: string; photo_consent_at: string | null }>(
      "select p.jpeg_base64, r.status, r.photo_consent_at from product_review_photos p join product_reviews r on r.id = p.review_id where r.id = $1",
      [id],
    );
    const row = rows[0];
    if (!row) return missing();
    const visible = row.status === "approved" && row.photo_consent_at !== null;
    if (!visible && !(await isReviewModerator(request))) return missing();
    return new Response(new Uint8Array(Buffer.from(row.jpeg_base64, "base64")), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": "inline",
      },
    });
  } catch {
    return new Response("Photo unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

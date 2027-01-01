import { revalidatePath } from "next/cache";
import { isReviewModerator, reviewProductByStoredId, sql } from "@/lib/review-store";
import { REJECTION_REASONS, ReviewError } from "@/lib/reviews";
import { errorResponse, readForm, requireSameOrigin } from "@/lib/review-http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    if (!(await isReviewModerator(request))) throw new ReviewError("Not authorized.", 401);
    requireSameOrigin(request);
    const form = await readForm(request, 8192);
    const id = String(form.get("id") ?? "");
    const previous = String(form.get("previous") ?? "");
    const action = String(form.get("action") ?? "");
    const reason = String(form.get("reason") ?? "");
    if (!/^[0-9a-f-]{36}$/i.test(id)) throw new ReviewError("Invalid review.");
    if (!["pending", "approved", "rejected"].includes(previous)) throw new ReviewError("Invalid status.");

    let rows: { product_id: string }[];
    if (action === "approve" || action === "approve_without_photo") {
      const removePhoto = action === "approve_without_photo";
      rows = await sql<{ product_id: string }>(
        `with changed as (
           update product_reviews
           set status = 'approved', moderation_reason = null, moderated_at = now(),
               photo_consent_at = case when $3::boolean then null else photo_consent_at end
           where id = $1 and status = $2
           returning id, product_id
         ), removed as (
           delete from product_review_photos
           where $3::boolean and review_id in (select id from changed)
           returning review_id
         )
         select product_id from changed`,
        [id, previous, removePhoto],
      );
    } else if (action === "reject") {
      if (!(REJECTION_REASONS as readonly string[]).includes(reason)) throw new ReviewError("Choose a moderation reason.");
      rows = await sql<{ product_id: string }>(
        "update product_reviews set status = 'rejected', moderation_reason = $3, moderated_at = now() where id = $1 and status = $2 returning product_id",
        [id, previous, reason],
      );
    } else if (action === "delete") {
      rows = await sql<{ product_id: string }>(
        "delete from product_reviews where id = $1 and status = $2 returning product_id",
        [id, previous],
      );
    } else {
      throw new ReviewError("Invalid action.");
    }

    const productPath = rows[0] ? reviewProductByStoredId(rows[0].product_id)?.path : null;
    if (productPath) revalidatePath(productPath);
    revalidatePath("/reviews/moderate");
    return new Response(null, {
      status: 303,
      headers: {
        Location: "/reviews/moderate?status=" + previous + (rows.length ? "" : "&changed=1"),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

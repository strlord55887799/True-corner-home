import Link from "next/link";
import { headers } from "next/headers";
import { isReviewModerator, reviewProductByStoredId, sql } from "@/lib/review-store";
import { ReviewModeratorLogin } from "@/components/ReviewModeratorLogin";
import type { ReviewSearch } from "@/lib/review-query";

export const dynamic = "force-dynamic";
export const metadata = { title: "Review moderation", robots: { index: false, follow: false } };

type Row = {
  id: string; product_id: string; order_id: string; customer_email: string;
  display_name: string; rating: number; title: string; body: string;
  status: string; moderation_reason: string | null; created_at: string | Date; has_photo: boolean;
};

const button = { border: "1px solid #aaa", borderRadius: 6, padding: "8px 12px", background: "#fff", color: "#222", cursor: "pointer" } as const;

export default async function ModerateReviewsPage({ searchParams }: { searchParams: Promise<ReviewSearch> }) {
  if (!(await isReviewModerator(await headers()))) {
    return <div className="mx-auto max-w-3xl px-4 py-8"><h1 className="font-serif text-3xl">Review moderation</h1><ReviewModeratorLogin /></div>;
  }
  const q = await searchParams;
  const status = q.status === "approved" || q.status === "rejected" ? q.status : "pending";
  const page = typeof q.page === "string" && /^\d{1,4}$/.test(q.page) ? Math.max(1, Number(q.page)) : 1;
  const order = status === "pending" ? "asc" : "desc";
  const rows = await sql<Row>(
    "select r.id, r.product_id, r.order_id, r.customer_email, r.display_name, r.rating, r.title, r.body, r.status, r.moderation_reason, r.created_at, exists(select 1 from product_review_photos p where p.review_id=r.id) as has_photo from product_reviews r where r.status=$1 order by r.created_at " + order + ", r.id " + order + " limit 51 offset $2",
    [status, (page - 1) * 50],
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="font-serif text-3xl">Review moderation</h1>
      <p className="mt-3">Publish honest positive and negative reviews. Reject only for the reasons listed below, never because of a low rating. Delete a review only when the customer asks for deletion.</p>
      <nav className="my-6 flex gap-6">
        {["pending", "approved", "rejected"].map((s) => (
          <Link key={s} href={"/reviews/moderate?status=" + s} className="underline" aria-current={s === status ? "page" : undefined}>
            {s[0].toUpperCase() + s.slice(1)}
          </Link>
        ))}
      </nav>
      {q.changed ? <p role="status">That review was already changed by another action. Check its current status.</p> : null}
      {!rows.length ? <p>No {status} reviews.</p> : null}
      <div className="space-y-6">
        {rows.slice(0, 50).map((r) => {
          const product = reviewProductByStoredId(r.product_id);
          return (
            <article key={r.id} className="rounded-xl border border-line p-5">
              <h2 className="text-xl font-semibold">
                {product ? <Link href={product.path} className="underline">{product.name}</Link> : r.product_id}
              </h2>
              <p className="mt-2"><strong>{r.rating} / 5</strong> {r.title}</p>
              <p className="mt-2 whitespace-pre-line break-words">{r.body}</p>
              {r.has_photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={"/api/reviews/photo/" + r.id} alt="Customer-submitted photo" style={{ maxWidth: "100%", width: 320, marginTop: 12 }} />
              ) : null}
              <p className="mt-3 break-all text-sm">
                {r.display_name} · Verified buyer · {new Date(r.created_at).toISOString().slice(0, 10)}
                <br />Private: {r.customer_email} · Order {r.order_id}
              </p>
              {r.moderation_reason ? <p className="mt-2 text-sm">Reason: {r.moderation_reason.replaceAll("_", " ")}</p> : null}
              <form action="/api/reviews/moderate" method="post" className="mt-4 flex flex-wrap items-center gap-3">
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="previous" value={r.status} />
                {r.status !== "approved" ? <button style={button} name="action" value="approve">Approve</button> : null}
                {r.has_photo ? <button style={button} name="action" value="approve_without_photo">{r.status === "approved" ? "Keep review, delete photo" : "Approve text, delete photo"}</button> : null}
              </form>
              <div className="mt-3 flex flex-wrap gap-3">
                {r.status !== "rejected" ? (
                  <form action="/api/reviews/moderate" method="post" className="flex flex-wrap gap-2">
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="previous" value={r.status} />
                    <select name="reason" required defaultValue="" aria-label="Rejection reason" style={button}>
                      <option value="" disabled>Reason for rejecting</option>
                      <option value="spam">Spam</option>
                      <option value="abusive">Abusive content</option>
                      <option value="personal_information">Personal information</option>
                      <option value="unrelated">Unrelated content</option>
                      <option value="inappropriate_photo">Inappropriate photo</option>
                      <option value="customer_request">Customer request</option>
                    </select>
                    <button style={button} name="action" value="reject">Reject</button>
                  </form>
                ) : null}
                <details>
                  <summary style={{ cursor: "pointer", padding: 8 }}>Delete…</summary>
                  <form action="/api/reviews/moderate" method="post" className="mt-2">
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="previous" value={r.status} />
                    <label><input type="checkbox" required /> The customer requested permanent deletion.</label>
                    <button style={{ ...button, marginLeft: 8 }} name="action" value="delete">Delete permanently</button>
                  </form>
                </details>
              </div>
            </article>
          );
        })}
      </div>
      <nav className="mt-6 flex gap-6">
        {page > 1 ? <Link className="underline" href={"/reviews/moderate?status=" + status + "&page=" + (page - 1)}>Previous</Link> : null}
        {rows.length > 50 ? <Link className="underline" href={"/reviews/moderate?status=" + status + "&page=" + (page + 1)}>Next</Link> : null}
      </nav>
    </div>
  );
}

import Link from "next/link";
import { getReviewsSafe, PAGE_SIZE, reviewFormPath } from "@/lib/reviews";
import type { ReviewProduct } from "@/lib/review-store";
import type { ReviewData } from "@/lib/review-types";

type Props = {
  product: Pick<ReviewProduct, "id" | "path">;
  data?: ReviewData;
  page?: number;
};

export async function ProductReviews({ product, data: provided, page = 1 }: Props) {
  const data = provided ?? await getReviewsSafe(product.id, page);
  const base = "/reviews?" + (product.id.startsWith("bundle:")
    ? "bundle=" + encodeURIComponent(product.id.slice(7))
    : "product=" + encodeURIComponent(product.id));
  const pages = Math.ceil(data.count / PAGE_SIZE);

  return (
    <section id="reviews" className="mt-12 border-t border-line pt-8" aria-labelledby="reviews-heading">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="reviews-heading" className="font-serif text-3xl">Customer reviews</h2>
        <Link href={reviewFormPath(product)} className="inline-flex min-h-11 items-center underline">Write a review</Link>
      </div>
      {data.unavailable ? (
        <p className="mt-4">Reviews are temporarily unavailable.</p>
      ) : data.count === 0 ? (
        <p className="mt-4">No reviews yet. Purchased this item? Share your honest experience.</p>
      ) : (
        <p className="mt-4">
          <span aria-hidden="true">{stars(Math.round(data.average))}</span>{" "}
          <strong>{data.average.toFixed(1)} out of 5</strong> · {data.count} {data.count === 1 ? "review" : "reviews"}
        </p>
      )}
      <div className="mt-6 space-y-6">
        {data.reviews.map((r) => (
          <article key={r.id} className="border-b border-line pb-6">
            <p>
              <span aria-hidden="true">{stars(r.rating)}</span>
              <span className="sr-only">{r.rating} out of 5 stars</span>
              {" "}<strong>{r.title}</strong>
            </p>
            <p className="mt-2 whitespace-pre-line break-words">{r.body}</p>
            {r.has_photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={"/api/reviews/photo/" + r.id} alt={"Photo from " + r.display_name} loading="lazy"
                style={{ maxWidth: "100%", width: 220, height: "auto", borderRadius: 8, marginTop: 12 }} />
            ) : null}
            <p className="mt-3 text-sm">
              {r.display_name} {r.verified_buyer ? <strong>· Verified buyer</strong> : null}{" "}
              · <time dateTime={r.created_at}>{r.created_at.slice(0, 10)}</time>
            </p>
          </article>
        ))}
      </div>
      {pages > 1 ? (
        <nav aria-label="Review pages" className="mt-6 flex gap-6">
          {page > 1 ? <Link className="underline" href={base + "&page=" + (page - 1)} rel="nofollow">Previous</Link> : null}
          {page < pages ? <Link className="underline" href={base + "&page=" + (page + 1)}>{page === 1 ? "Read all reviews" : "Next"}</Link> : null}
        </nav>
      ) : null}
      <p className="mt-6 text-sm">Reviews come from verified buyers. We publish positive and negative reviews and remove only content that breaks our content rules.</p>
    </section>
  );
}

function stars(n: number): string {
  const value = Math.max(0, Math.min(5, n));
  return "★".repeat(value) + "☆".repeat(5 - value);
}

import { createHash, randomUUID } from "node:crypto";
import sharp from "sharp";
import { sql, findEligibleOrder, type ReviewProduct } from "@/lib/review-store";
import type { PublicReview, ReviewData } from "@/lib/review-types";

export const PAGE_SIZE = 10;
export const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
export const MAX_REQUEST_BYTES = MAX_PHOTO_BYTES + 64 * 1024;
export const REJECTION_REASONS = ["spam", "abusive", "personal_information", "unrelated", "inappropriate_photo", "customer_request"] as const;

export class ReviewError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}

export async function getReviews(productId: string, page = 1): Promise<ReviewData> {
  const safePage = Number.isInteger(page) && page > 0 ? Math.min(page, 10000) : 1;
  const [summary, rows] = await Promise.all([
    sql<{ count: number | string; average: number | string | null }>(
      "select count(*) as count, avg(rating) as average from product_reviews where product_id = $1 and status = 'approved' and verified_buyer = true",
      [productId],
    ),
    sql<PublicReview>(
      `select r.id, r.display_name, r.rating, r.title, r.body, r.created_at, r.verified_buyer,
              exists(select 1 from product_review_photos p where p.review_id = r.id and r.photo_consent_at is not null) as has_photo
       from product_reviews r
       where r.product_id = $1 and r.status = 'approved' and r.verified_buyer = true
       order by r.created_at desc, r.id desc
       limit $2 offset $3`,
      [productId, PAGE_SIZE, (safePage - 1) * PAGE_SIZE],
    ),
  ]);
  const count = Number(summary[0]?.count ?? 0);
  return {
    count,
    average: count ? Math.round(Number(summary[0].average) * 10) / 10 : 0,
    reviews: rows.map((r) => ({
      ...r,
      rating: Number(r.rating),
      created_at: new Date(r.created_at).toISOString(),
    })),
  };
}

export async function getReviewsSafe(productId: string, page = 1): Promise<ReviewData> {
  try {
    return await getReviews(productId, page);
  } catch {
    console.error("Could not load product reviews.");
    return { count: 0, average: 0, reviews: [], unavailable: true };
  }
}

export function reviewSchema(data: ReviewData) {
  const reviews = data.reviews.filter((r) => r.verified_buyer && Number.isInteger(r.rating) && r.rating >= 1 && r.rating <= 5);
  if (data.unavailable || data.count < 1 || reviews.length === 0) return {};
  return {
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: data.average,
      reviewCount: data.count,
      bestRating: 5,
      worstRating: 1,
    },
    review: reviews.slice(0, 5).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.display_name },
      datePublished: r.created_at.slice(0, 10),
      ...(r.title ? { name: r.title } : {}),
      reviewBody: r.body,
      reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 },
    })),
  };
}

export function reviewFormPath(product: Pick<ReviewProduct, "id">): string {
  return product.id.startsWith("bundle:")
    ? "/reviews/write?bundle=" + encodeURIComponent(product.id.slice(7))
    : "/reviews/write?product=" + encodeURIComponent(product.id);
}

function text(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim().replace(/\u0000/g, "") : "";
}

export async function limit(key: string, max: number, windowMs: number): Promise<void> {
  const hashed = createHash("sha256").update(key).digest("hex");
  const rows = await sql<{ count: number }>(
    `insert into product_review_limits (key, count, reset_at)
     values ($1, 1, now() + ($2::int * interval '1 millisecond'))
     on conflict (key) do update set
       count = case when product_review_limits.reset_at <= now() then 1 else product_review_limits.count + 1 end,
       reset_at = case when product_review_limits.reset_at <= now() then excluded.reset_at else product_review_limits.reset_at end
     returning count`,
    [hashed, windowMs],
  );
  if (Number(rows[0]?.count ?? max + 1) > max) {
    throw new ReviewError("Too many attempts. Please try again later.", 429);
  }
}

async function processPhoto(file: File): Promise<string> {
  if (file.size > MAX_PHOTO_BYTES) throw new ReviewError("Photo must be 3 MB or smaller.");
  const input = Buffer.from(await file.arrayBuffer());
  const jpeg = input.length > 3 && input[0] === 0xff && input[1] === 0xd8 && input[2] === 0xff;
  const png = input.length > 8 && input.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const webp = input.length > 12 && input.toString("ascii", 0, 4) === "RIFF" && input.toString("ascii", 8, 12) === "WEBP";
  if (!jpeg && !png && !webp) throw new ReviewError("Upload a JPEG, PNG, or WebP photo.");
  try {
    // Re-encoding removes EXIF metadata, including location.
    const output = await sharp(input, { limitInputPixels: 40_000_000, failOn: "warning" })
      .rotate()
      .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 80 })
      .toBuffer();
    return output.toString("base64");
  } catch {
    throw new ReviewError("This photo could not be read. Try a different JPEG, PNG, or WebP photo.");
  }
}

export async function submitReview(product: ReviewProduct, form: FormData): Promise<void> {
  if (text(form, "website")) throw new ReviewError("Could not submit this review.");
  const orderId = text(form, "orderId");
  const email = text(form, "email").toLowerCase();
  const displayName = text(form, "displayName");
  const ratingText = text(form, "rating");
  const title = text(form, "title");
  const body = text(form, "body");

  if (!orderId || orderId.length > 255) throw new ReviewError("Enter your order ID.");
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ReviewError("Enter the email address used at checkout.");
  if (displayName.length < 1 || displayName.length > 40 || displayName.includes("@")) throw new ReviewError("Enter a display name of 1–40 characters, such as your first name. Do not use an email address.");
  if (!/^[1-5]$/.test(ratingText)) throw new ReviewError("Choose a rating from 1 to 5 stars.");
  if (title.length > 100) throw new ReviewError("Title must be 100 characters or fewer.");
  if (body.length < 10 || body.length > 2000) throw new ReviewError("Write a review of 10–2,000 characters.");
  if (text(form, "consent") !== "yes") throw new ReviewError("Please agree to the publication of your review.");

  const matched = await findEligibleOrder(orderId, email, product);
  if (!matched) {
    throw new ReviewError("We couldn't match that order ID and email to a paid order containing this item.", 403);
  }

  const upload = form.get("photo");
  let photo: string | null = null;
  if (upload && typeof upload !== "string" && upload.size > 0) {
    if (text(form, "photoConsent") !== "yes") throw new ReviewError("Please agree to publishing your photo, or remove the photo.");
    photo = await processPhoto(upload);
  }

  // One SQL statement stores the review and its photo atomically.
  const rows = await sql<{ id: string }>(
    `with inserted as (
       insert into product_reviews
         (id, product_id, order_id, customer_email, display_name, rating, title, body, verified_buyer, photo_consent_at, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,true,case when $9::text is null then null else now() end,'pending')
       on conflict do nothing
       returning id
     ), saved_photo as (
       insert into product_review_photos (review_id, jpeg_base64)
       select id, $9::text from inserted where $9::text is not null
       returning review_id
     )
     select id from inserted`,
    [randomUUID(), product.id, matched, email, displayName, Number(ratingText), title, body, photo],
  );
  if (!rows.length) throw new ReviewError("You have already submitted a review for this item. Contact the store if you need to change or remove it.", 409);
  try {
    await sql("delete from product_review_limits where reset_at < now() - interval '1 day'");
  } catch {
    // Cleanup failure must not make a saved review appear to have failed.
  }
}

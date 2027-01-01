import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductReviews } from "@/components/ProductReviews";
import { selectedReviewProduct, type ReviewSearch } from "@/lib/review-query";

export const dynamic = "force-dynamic";
export const metadata = { title: "Customer reviews", robots: { index: false, follow: true } };

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<ReviewSearch> }) {
  const query = await searchParams;
  const product = selectedReviewProduct(query);
  if (!product) notFound();
  const parsed = typeof query.page === "string" && /^\d{1,4}$/.test(query.page) ? Number(query.page) : 1;
  const page = Math.max(1, parsed);
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="font-serif text-3xl"><Link href={product.path} className="underline">{product.name}</Link></h1>
      <ProductReviews product={product} page={page} />
    </div>
  );
}

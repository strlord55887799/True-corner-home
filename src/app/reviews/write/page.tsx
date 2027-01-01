import Link from "next/link";
import { ReviewForm } from "@/components/ReviewForm";
import { selectedReviewProduct, type ReviewSearch } from "@/lib/review-query";

export const dynamic = "force-dynamic";
export const metadata = { title: "Write a review", robots: { index: false, follow: false }, referrer: "same-origin" };

export default async function WriteReviewPage({ searchParams }: { searchParams: Promise<ReviewSearch> }) {
  const product = selectedReviewProduct(await searchParams);
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="font-serif text-3xl">Write a review</h1>
      {product ? (
        <>
          <p className="mb-6 mt-3"><Link href={product.path} className="underline">{product.name}</Link></p>
          <ReviewForm key={product.id} productId={product.id} productPath={product.path} />
        </>
      ) : (
        <p className="mt-4">Choose an item from <Link href="/shop" className="underline">the shop</Link>, then select “Write a review” on its page.</p>
      )}
    </div>
  );
}

import { reviewProduct } from "@/lib/review-store";
import { limit, MAX_REQUEST_BYTES, ReviewError, submitReview } from "@/lib/reviews";
import { errorResponse, json, readForm, requireSameOrigin } from "@/lib/review-http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim()
      || request.headers.get("x-real-ip")?.trim()
      || "unknown";
    await limit("submit:" + ip, 10, 60 * 60 * 1000);
    const form = await readForm(request, MAX_REQUEST_BYTES);
    const productKey = form.get("product");
    const bundleKey = form.get("bundle");
    const product = typeof bundleKey === "string" && bundleKey
      ? reviewProduct(bundleKey, "bundle")
      : typeof productKey === "string" && productKey
        ? reviewProduct(productKey, "product")
        : null;
    if (!product) throw new ReviewError("Product not found.", 404);
    await submitReview(product, form);
    return json({ ok: true, message: "Thank you. Your review was received and will appear after moderation." }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}

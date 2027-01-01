import { canonicalOrigin } from "@/lib/review-store";
import { ReviewError } from "@/lib/reviews";

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export function requireSameOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  const allowed = new Set([canonicalOrigin, canonicalOrigin.replace("https://", "https://www.")]);
  const site = process.env.SITE_URL?.trim();
  if (site) {
    try { allowed.add(new URL(site).origin); } catch { /* ignore invalid configuration */ }
  }
  if (process.env.VERCEL && process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL) {
    allowed.add("https://" + process.env.VERCEL_URL);
  }
  if (process.env.NODE_ENV !== "production") {
    allowed.add("http://localhost:3000");
    allowed.add("http://127.0.0.1:3000");
  }
  if (!origin || !allowed.has(origin)) throw new ReviewError("Request origin is not allowed.", 403);
}

export async function readBody(request: Request, maxBytes: number): Promise<Buffer> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > maxBytes) throw new ReviewError("Upload is too large. Use a photo of 3 MB or smaller.", 413);
  if (!request.body) throw new ReviewError("Missing form data.");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new ReviewError("Upload is too large. Use a photo of 3 MB or smaller.", 413);
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

export async function readForm(request: Request, maxBytes: number): Promise<FormData> {
  const contentType = request.headers.get("content-type") ?? "";
  const body = await readBody(request, maxBytes);
  try {
    if (contentType.toLowerCase().startsWith("multipart/form-data")) {
      return await new Response(new Uint8Array(body), { headers: { "content-type": contentType } }).formData();
    }
    if (contentType.toLowerCase().startsWith("application/x-www-form-urlencoded")) {
      const form = new FormData();
      for (const [key, value] of new URLSearchParams(body.toString("utf8"))) form.append(key, value);
      return form;
    }
  } catch {
    throw new ReviewError("Could not read the form.");
  }
  throw new ReviewError("Unsupported form format.", 415);
}

export function errorResponse(error: unknown): Response {
  if (error instanceof ReviewError) return json({ error: error.message }, error.status);
  console.error("Review request failed.");
  return json({ error: "Could not complete this request. Please try again later." }, 500);
}

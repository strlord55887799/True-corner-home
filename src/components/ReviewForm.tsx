"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

const field = { width: "100%", padding: "10px 12px", border: "1px solid #bbb", borderRadius: 8, background: "#fff", color: "#222", marginTop: 4 } as const;
const label = { display: "block", marginBottom: 16 } as const;

async function preparePhoto(file: File): Promise<File> {
  if (file.size <= 3 * 1024 * 1024) return file;
  if (file.size > 25 * 1024 * 1024) throw new Error("Choose a photo smaller than 25 MB.");
  // Resize large phone photos in the browser to stay below Vercel's request limit.
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not resize this photo.");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob || blob.size > 3 * 1024 * 1024) throw new Error("Choose a photo of 3 MB or smaller.");
    return new File([blob], "photo.jpg", { type: "image/jpeg" });
  } catch {
    throw new Error("Could not resize this photo. Choose a JPEG, PNG, or WebP photo of 3 MB or smaller.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ReviewForm({ productId, productPath }: { productId: string; productPath: string }) {
  const [orderId, setOrderId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [hasPhoto, setHasPhoto] = useState(false);
  const bundle = productId.startsWith("bundle:");

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const order = params.get("order");
    if (order && order.length <= 255) setOrderId(order);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = new FormData(event.currentTarget);
      const photo = data.get("photo");
      if (photo && typeof photo !== "string" && photo.size > 0) data.set("photo", await preparePhoto(photo));
      else data.delete("photo");
      const response = await fetch("/api/reviews", { method: "POST", body: data });
      const result = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not submit your review. Please try again.");
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not submit your review. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div role="status">
        <p>Thank you. Your review was received and will appear after moderation.</p>
        <p style={{ marginTop: 12 }}><Link href={productPath + "#reviews"} className="underline">Back to the product</Link></p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} action="/api/reviews" method="post" encType="multipart/form-data">
      <input type="hidden" name={bundle ? "bundle" : "product"} value={bundle ? productId.slice(7) : productId} />
      <div aria-hidden="true" style={{ display: "none" }}>
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <label style={label}>Order ID
        <input style={field} name="orderId" required maxLength={255} value={orderId} onChange={(e) => setOrderId(e.target.value)} />
        <span style={{ display: "block", fontSize: 13, marginTop: 4 }}>The order ID appears in your review invitation. It will not be shown publicly.</span>
      </label>
      <label style={label}>Email used at checkout
        <input style={field} name="email" type="email" autoComplete="email" required maxLength={254} />
        <span style={{ display: "block", fontSize: 13, marginTop: 4 }}>Used only to confirm your purchase. It will not be shown publicly.</span>
      </label>
      <fieldset style={{ marginBottom: 16 }}>
        <legend>Your rating</legend>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 6 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} style={{ display: "inline-flex", gap: 5, alignItems: "center" }}>
              <input type="radio" name="rating" value={n} required /> {n} {n === 1 ? "star" : "stars"}
            </label>
          ))}
        </div>
      </fieldset>
      <label style={label}>Title (optional)
        <input style={field} name="title" maxLength={100} />
      </label>
      <label style={label}>Your review
        <textarea style={field} name="body" required minLength={10} maxLength={2000} rows={5} />
      </label>
      <label style={label}>Display name
        <input style={field} name="displayName" required maxLength={40} placeholder="First name or nickname" />
      </label>
      <label style={label}>Photo (optional)
        <input style={field} name="photo" type="file" accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setHasPhoto(Boolean(e.target.files?.length))} />
        <span style={{ display: "block", fontSize: 13, marginTop: 4 }}>JPEG, PNG, or WebP. Avoid including faces, addresses, or other personal details.</span>
      </label>
      {hasPhoto ? (
        <label style={label}>
          <input type="checkbox" name="photoConsent" value="yes" required /> This is my photo, and the store may publish it alongside my review on this website.
        </label>
      ) : null}
      <label style={label}>
        <input type="checkbox" name="consent" value="yes" required /> Publish my review and display name on this website. See our <Link href="/privacy" className="underline">Privacy Policy</Link>.
      </label>
      {error ? <p role="alert" style={{ color: "#a32020", marginBottom: 12 }}>{error}</p> : null}
      <button type="submit" disabled={busy} style={{ background: "#24392f", color: "#fff", padding: "12px 22px", borderRadius: 8, opacity: busy ? 0.6 : 1 }}>
        {busy ? "Submitting…" : "Submit review"}
      </button>
      <noscript><p>Please enable JavaScript to submit a review.</p></noscript>
    </form>
  );
}

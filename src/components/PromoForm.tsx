"use client";

import { FormEvent, useState } from "react";

export function PromoForm() {
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setStatus("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/promo", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          subject: String(form.get("subject") ?? ""),
          body: String(form.get("body") ?? ""),
        }),
      });
      const data = (await response.json()) as { error?: string; sent?: number };
      if (!response.ok) throw new Error(data.error || "Could not send that email.");
      setStatus(`Sent to ${data.sent ?? 0} subscribers.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not send that email.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-2xl border border-line bg-paper p-4">
      <label className="block text-sm">
        Subject
        <input name="subject" required maxLength={140} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
      </label>
      <label className="block text-sm">
        Message
        <textarea name="body" required rows={12} maxLength={8000} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
      </label>
      <button type="submit" disabled={pending} className="rounded-full bg-forest px-4 py-2 text-sm font-medium text-paper disabled:opacity-60">
        {pending ? "Sending…" : "Send to subscribers"}
      </button>
      {status ? <p className="text-sm text-muted">{status}</p> : null}
    </form>
  );
}

"use client";

import { FormEvent, useState } from "react";

export function ContactForm() {
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setStatus("");
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
        }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not send the message.");
      form.reset();
      setStatus("Message received. Dan will follow up by email.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not send the message.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 grid gap-3 rounded-2xl border border-line bg-paper p-4">
      <label className="text-sm">
        Name
        <input name="name" required className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
      </label>
      <label className="text-sm">
        Email
        <input name="email" type="email" required className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
      </label>
      <label className="text-sm">
        Message
        <textarea name="message" required rows={5} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
      </label>
      <button type="submit" disabled={pending} className="rounded-full bg-forest px-4 py-3 font-medium text-paper">
        {pending ? "Sending…" : "Send message"}
      </button>
      {status ? <p className="text-sm text-muted">{status}</p> : null}
    </form>
  );
}

"use client";

import { FormEvent, useState } from "react";

export function EmailSignup() {
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setStatus("");
    const form = event.currentTarget;
    const email = String(new FormData(form).get("email") ?? "");
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not save that email.");
      form.reset();
      setStatus("Thanks. You are on the list for first-order offers.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not save that email.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mx-auto mt-12 max-w-6xl px-4">
      <div className="rounded-3xl border border-line bg-paper p-6 sm:flex sm:items-end sm:justify-between sm:gap-6">
        <div>
          <h2 className="font-serif text-2xl text-forest">Get 10% off your first order</h2>
          <p className="mt-2 text-sm text-muted">Leave your email and the shop will follow up with the offer.</p>
        </div>
        <form onSubmit={onSubmit} className="mt-4 flex w-full flex-col gap-2 sm:mt-0 sm:max-w-md sm:flex-row">
          <label className="sr-only" htmlFor="signup-email">
            Email
          </label>
          <input
            id="signup-email"
            name="email"
            type="email"
            required
            placeholder="Email address"
            className="w-full rounded-full border border-line px-4 py-2"
          />
          <button
            type="submit"
            disabled={pending}
            className="rounded-full bg-forest px-4 py-2 text-sm font-medium text-paper disabled:opacity-60"
          >
            Sign up
          </button>
        </form>
      </div>
      {status ? <p className="mt-2 text-sm text-muted">{status}</p> : null}
    </section>
  );
}

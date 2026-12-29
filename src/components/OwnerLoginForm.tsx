"use client";

import { FormEvent, useState } from "react";

export function OwnerLoginForm() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const password = String(new FormData(event.currentTarget).get("password") ?? "");
    try {
      const response = await fetch("/api/owner/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not sign in.");
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 max-w-sm space-y-3">
      <label className="block text-sm">
        Owner password
        <input name="password" type="password" required className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
      </label>
      {error ? <p className="text-sm text-clay">{error}</p> : null}
      <button type="submit" disabled={pending} className="rounded-full bg-forest px-4 py-2 text-sm font-medium text-paper disabled:opacity-60">
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}

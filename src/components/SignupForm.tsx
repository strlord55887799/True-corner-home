"use client";

import Link from "next/link";
import { FormEvent, useId, useState } from "react";
import { SIGNUP_ERROR, SIGNUP_SUCCESS, trackSignup, writeStore } from "@/lib/signup-client";

export function SignupForm({
  source,
  buttonLabel,
  successMessage = SIGNUP_SUCCESS,
  showOffer = true,
}: {
  source: "popup" | "banner" | "footer";
  buttonLabel: string;
  successMessage?: string;
  showOffer?: boolean;
}) {
  const inputId = useId();
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setStatus("");
    trackSignup("signup_submit", source);
    const email = String(new FormData(event.currentTarget).get("email") ?? "");
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, source }),
      });
      if (!response.ok) throw new Error(SIGNUP_ERROR);
      writeStore("tch-subscribed", "1");
      trackSignup("signup_success", source);
      setDone(true);
      setStatus(successMessage);
    } catch {
      setStatus(SIGNUP_ERROR);
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="space-y-2 text-sm">
        <p>{status}</p>
        {showOffer ? (
          <button
            type="button"
            className="rounded-full border border-line px-3 py-1"
            onClick={() => navigator.clipboard?.writeText("WELCOME10").catch(() => undefined)}
          >
            Copy code
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2">
      <label className="block text-sm font-medium" htmlFor={inputId}>
        Email
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={inputId}
          name="email"
          type="email"
          required
          autoComplete="email"
          className="w-full rounded-full border border-line bg-paper px-3 py-2 text-sm text-ink"
        />
        <button type="submit" disabled={pending} className="rounded-full bg-forest px-4 py-2 text-sm text-paper disabled:opacity-60">
          {buttonLabel}
        </button>
      </div>
      <p className="text-xs leading-5 opacity-80">
        By signing up, you agree to receive marketing emails from True Corner Home. Unsubscribe anytime using the link in
        any email. See our{" "}
        <Link href="/privacy" className="underline">
          Privacy Policy
        </Link>
        .
      </p>
      {status ? <p className="text-sm">{status}</p> : null}
    </form>
  );
}

"use client";

import { FormEvent, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const HIDDEN_PATHS = ["/cart", "/checkout", "/checkout/success", "/orders", "/promo", "/unsubscribe"];

function hiddenOn(pathname: string): boolean {
  return HIDDEN_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export function SignupPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("");
  const hidden = hiddenOn(pathname);

  useEffect(() => {
    if (hidden) {
      setOpen(false);
      return;
    }
    if (window.localStorage.getItem("tch-signup-dismissed") === "1") return;
    const timer = window.setTimeout(() => setOpen(true), 12000);
    return () => window.clearTimeout(timer);
  }, [hidden]);

  function dismiss() {
    window.localStorage.setItem("tch-signup-dismissed", "1");
    setOpen(false);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "");
    const response = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setStatus(data.error || "Could not save that email.");
      return;
    }
    setStatus("Thanks. Check your email for the welcome note.");
    window.localStorage.setItem("tch-signup-dismissed", "1");
  }

  if (hidden || !open) return null;

  return (
    <div className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md rounded-3xl border border-line bg-paper p-4 shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-serif text-xl text-forest">Get 10% off your first order</p>
          <p className="mt-1 text-sm text-muted">Use WELCOME10 at checkout after you sign up.</p>
        </div>
        <button type="button" className="text-sm text-muted" onClick={dismiss}>
          Close
        </button>
      </div>
      <form onSubmit={onSubmit} className="mt-3 flex gap-2">
        <input name="email" type="email" required placeholder="Email address" className="w-full rounded-full border border-line px-3 py-2 text-sm" />
        <button type="submit" className="rounded-full bg-forest px-3 py-2 text-sm text-paper">
          Sign up
        </button>
      </form>
      {status ? <p className="mt-2 text-sm text-muted">{status}</p> : null}
    </div>
  );
}

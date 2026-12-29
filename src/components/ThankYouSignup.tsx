"use client";

import Link from "next/link";
import { useState } from "react";

export function ThankYouSignup({
  orderId,
  token,
  maskedEmail,
}: {
  orderId: string;
  token: string;
  maskedEmail: string;
}) {
  const [status, setStatus] = useState("");
  const [hidden, setHidden] = useState(false);

  if (hidden) return null;

  return (
    <section className="mt-6 rounded-2xl border border-line bg-paper p-5">
      <h2 className="font-serif text-2xl text-forest">Want more ideas for your home?</h2>
      <p className="mt-2 text-sm text-muted">
        Join the True Corner Home email list for decorating tips, new arrivals, and special offers.
      </p>
      <p className="mt-2 text-sm">Email: {maskedEmail}</p>
      <p className="mt-2 text-xs text-muted">
        By clicking &quot;Join the email list,&quot; you agree to receive marketing emails from True Corner Home at the email
        used for this order. Unsubscribe anytime using the link in any email. See our{" "}
        <Link href="/privacy" className="underline">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          className="rounded-full bg-forest px-4 py-2 text-sm text-paper"
          onClick={async () => {
            const response = await fetch("/api/subscribe/order", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ orderId, token }),
            });
            if (!response.ok) {
              setStatus("We couldn't save your email. Please check the address and try again.");
              return;
            }
            setStatus("You're on the list! Watch your inbox for home tips and offers from True Corner Home.");
          }}
        >
          Join the email list
        </button>
        <button type="button" className="text-sm text-muted underline" onClick={() => setHidden(true)}>
          No thanks
        </button>
      </div>
      {status ? <p className="mt-3 text-sm">{status}</p> : null}
    </section>
  );
}

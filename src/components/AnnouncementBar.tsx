"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SignupForm } from "@/components/SignupForm";
import { readStore, writeStore } from "@/lib/signup-client";

const DAY = 24 * 60 * 60 * 1000;

function shippingOnly(pathname: string): boolean {
  return pathname === "/cart" || pathname.startsWith("/checkout") || pathname.startsWith("/order/");
}

export function AnnouncementBar({ shippingLabel }: { shippingLabel: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const plain = shippingOnly(pathname);

  useEffect(() => {
    const hideUntil = Number(readStore("tch-banner-hide-until") || "0");
    setHidden(hideUntil > Date.now() || readStore("tch-subscribed") === "1");
  }, [pathname]);

  if (plain || hidden) {
    return (
      <div className="bg-forest px-4 py-2 text-center text-sm text-paper">
        {shippingLabel}
      </div>
    );
  }

  return (
    <div className="bg-forest px-4 py-2 text-paper">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-2 text-center text-sm sm:flex-row">
        <p>
          {shippingLabel} 10% off your first order.
        </p>
        <button type="button" className="rounded-full bg-paper px-3 py-1 text-forest" onClick={() => setOpen((value) => !value)}>
          Get 10% off
        </button>
        <button
          type="button"
          className="text-paper/80 underline"
          onClick={() => {
            writeStore("tch-banner-hide-until", String(Date.now() + 7 * DAY));
            setHidden(true);
          }}
        >
          Dismiss
        </button>
      </div>
      {open ? (
        <div className="mx-auto mt-3 max-w-md rounded-2xl bg-paper p-4 text-ink">
          <p className="font-medium">10% off your first order</p>
          <p className="mt-1 text-sm text-muted">Sign up for emails. Free shipping on orders of $45 or more after discount.</p>
          <div className="mt-3">
            <SignupForm source="banner" buttonLabel="Send my code" />
          </div>
        </div>
      ) : null}
    </div>
  );
}

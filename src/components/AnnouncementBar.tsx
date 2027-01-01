"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SignupForm } from "@/components/SignupForm";
import { BUNDLE_BANNER } from "@/lib/seasonal-copy";
import { readStore, writeStore } from "@/lib/signup-client";

const DAY = 24 * 60 * 60 * 1000;

function shippingOnly(pathname: string): boolean {
  return pathname === "/cart" || pathname.startsWith("/checkout") || pathname.startsWith("/order/");
}

export function AnnouncementBar({ shippingLabel }: { shippingLabel: string }) {
  void shippingLabel;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const plain = shippingOnly(pathname);

  useEffect(() => {
    const hideUntil = Number(readStore("tch-banner-hide-until") || "0");
    setHidden(hideUntil > Date.now() || readStore("tch-subscribed") === "1");
  }, [pathname]);

  const bundleLine = (
    <Link href="/shop/bundles" className="underline">
      {BUNDLE_BANNER}
    </Link>
  );

  if (plain || hidden) {
    return (
      <div className="bg-forest px-4 py-2 text-center text-sm text-paper">
        <p>{bundleLine}</p>
      </div>
    );
  }

  return (
    <div className="bg-forest px-4 py-2 text-paper">
      <div className="mx-auto flex max-w-6xl flex-row items-center justify-center gap-2 text-center text-sm">
        <div className="min-w-0 flex-1">
          <p className="truncate sm:whitespace-normal">{bundleLine}</p>
        </div>
        <button type="button" className="shrink-0 rounded-full bg-paper px-3 py-1 text-forest" onClick={() => setOpen((value) => !value)}>
          Get email updates
        </button>
        <button
          type="button"
          aria-label="Dismiss announcement"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-paper/80"
          onClick={() => {
            writeStore("tch-banner-hide-until", String(Date.now() + 7 * DAY));
            setHidden(true);
          }}
        >
          <span aria-hidden="true" className="text-xl leading-none">×</span>
        </button>
      </div>
      {open ? (
        <div className="mx-auto mt-3 max-w-md rounded-2xl bg-paper p-4 text-ink">
          <p className="font-medium">Get home organization ideas and new arrivals by email.</p>
          <div className="mt-3">
            <SignupForm source="banner" buttonLabel="Sign up" />
          </div>
        </div>
      ) : null}
    </div>
  );
}

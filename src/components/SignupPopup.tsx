"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { SignupForm } from "@/components/SignupForm";
import { readStore, trackSignup, writeStore } from "@/lib/signup-client";

const DAY = 24 * 60 * 60 * 1000;

function excluded(pathname: string): boolean {
  return (
    pathname === "/cart" ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/order/") ||
    pathname === "/unsubscribe" ||
    pathname === "/contact" ||
    pathname === "/shipping" ||
    pathname === "/returns" ||
    pathname === "/privacy" ||
    pathname === "/orders" ||
    pathname === "/promo"
  );
}

function mobileView(): boolean {
  return window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
}

export function SignupPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const previousFocus = useRef<HTMLElement | null>(null);
  const hidden = excluded(pathname);

  useEffect(() => {
    if (readStore("tch-signup-dismissed") === "1" && readStore("tch-subscribed") !== "1") {
      writeStore("tch-popup-dismissals", "1");
      writeStore("tch-popup-hide-until", String(Date.now() + 7 * DAY));
      writeStore("tch-signup-dismissed", "");
    }
  }, []);

  useEffect(() => {
    if (hidden) {
      setOpen(false);
      return;
    }
    if (readStore("tch-subscribed") === "1") return;
    if (readStore("tch-popup-visit", true) === "1") return;
    const hideUntil = Number(readStore("tch-popup-hide-until") || "0");
    if (hideUntil > Date.now()) return;

    const mobile = mobileView();
    const started = Date.now();
    let activeMs = 0;
    let last = Date.now();
    let shown = false;

    const canShow = () => {
      if (shown || document.hidden) return false;
      const active = document.activeElement;
      if (active instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName)) return false;
      if (document.querySelector("[role='dialog']")) return false;
      const footer = document.getElementById("footer-signup");
      if (footer) {
        const rect = footer.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) return false;
      }
      return true;
    };

    const show = () => {
      if (!canShow()) return;
      shown = true;
      previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      writeStore("tch-popup-visit", "1", true);
      setOpen(true);
      trackSignup("signup_view", "popup");
    };

    const onScroll = () => {
      const footer = document.getElementById("footer-signup");
      if (footer) {
        const rect = footer.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          setOpen(false);
          return;
        }
      }
      const scrolled = window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const elapsed = Date.now() - started;
      if (mobile && elapsed < 10000) return;
      if (scrolled >= 0.6) show();
    };
    const onExit = (event: MouseEvent) => {
      if (mobile || Date.now() - started < 8000) return;
      if (!event.relatedTarget && event.clientY <= 0) show();
    };
    const timer = window.setInterval(() => {
      const now = Date.now();
      if (!document.hidden) activeMs += now - last;
      last = now;
      const elapsed = Date.now() - started;
      if (mobile) {
        if (elapsed >= 10000 && activeMs >= 30000) show();
      } else if (activeMs >= 25000) {
        show();
      }
    }, 500);

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseout", onExit);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseout", onExit);
    };
  }, [hidden, pathname]);

  function dismiss() {
    const count = Number(readStore("tch-popup-dismissals") || "0") + 1;
    writeStore("tch-popup-dismissals", String(count));
    writeStore("tch-popup-hide-until", String(Date.now() + (count >= 2 ? 30 : 7) * DAY));
    trackSignup("signup_dismiss", "popup");
    setOpen(false);
    previousFocus.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (hidden || !open) return null;
  const mobile = typeof window !== "undefined" && mobileView();

  return (
    <div className={mobile ? "fixed inset-x-0 bottom-0 z-50" : "fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"}>
      {!mobile ? <button type="button" aria-label="Close signup" className="absolute inset-0" onClick={dismiss} /> : null}
      <div
        role="dialog"
        aria-modal={!mobile}
        aria-labelledby="signup-popup-title"
        className={`relative z-10 border border-line bg-paper p-5 shadow-lg ${
          mobile ? "max-h-[50vh] overflow-auto rounded-t-3xl" : "w-full max-w-[420px] rounded-3xl"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p id="signup-popup-title" className="font-serif text-2xl text-forest">
              Get home organization ideas and new arrivals by email.
            </p>
            <p className="mt-2 text-sm text-muted">
              Join the email list for home organization ideas and new arrivals. New customers can use WELCOME10 on a first order. Bundles are excluded.
            </p>
          </div>
          <button type="button" className="text-sm text-muted" onClick={dismiss}>
            Close
          </button>
        </div>
        <div className="mt-4">
          <SignupForm source="popup" buttonLabel="Get my 10% off" />
        </div>
        <button type="button" className="mt-3 text-sm text-muted underline" onClick={dismiss}>
          No thanks
        </button>
      </div>
    </div>
  );
}

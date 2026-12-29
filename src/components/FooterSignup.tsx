"use client";

import { usePathname } from "next/navigation";
import { SignupForm } from "@/components/SignupForm";

function hidden(pathname: string): boolean {
  return (
    pathname === "/cart" ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/order/") ||
    pathname === "/unsubscribe"
  );
}

export function FooterSignup() {
  const pathname = usePathname();
  if (hidden(pathname)) return null;
  return (
    <section id="footer-signup" className="border-t border-line bg-paper">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h2 className="font-serif text-2xl text-forest">Get home organization ideas and new arrivals by email.</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Sign up for home organization ideas and new arrivals. WELCOME10: First orders only. Excludes bundles and sale-priced items.
        </p>
        <div className="mt-4 max-w-md">
          <SignupForm source="footer" buttonLabel="Send my 10% off" />
        </div>
      </div>
    </section>
  );
}

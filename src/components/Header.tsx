"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "./CartProvider";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/guides", label: "Guides" },
  { href: "/tips", label: "Builder Tips" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="min-w-0" onClick={() => setOpen(false)}>
          <span className="block font-serif text-xl leading-none text-forest">True Corner Home</span>
          <span className="mt-1 block truncate text-xs text-muted">Cedar Lake, Indiana</span>
        </Link>
        <nav className="hidden items-center gap-5 text-sm md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-ink hover:text-forest">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            className="rounded-full bg-forest px-3 py-2 text-sm font-medium text-paper"
          >
            Cart{count > 0 ? ` (${count})` : ""}
          </Link>
          <button
            type="button"
            className="rounded-full border border-line px-3 py-2 text-sm md:hidden"
            aria-expanded={open}
            aria-label="Open menu"
            onClick={() => setOpen((value) => !value)}
          >
            Menu
          </button>
        </div>
      </div>
      {open ? (
        <nav className="border-t border-line bg-paper px-4 py-3 md:hidden">
          <div className="flex flex-col gap-3 text-base">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            ))}
            <Link href="/shipping" onClick={() => setOpen(false)}>
              Shipping & returns
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}

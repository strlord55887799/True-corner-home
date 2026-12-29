import Link from "next/link";
import { store } from "@/lib/catalog";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-forest text-paper">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="font-serif text-2xl">True Corner Home</p>
          <p className="mt-2 text-sm text-paper/80">{store.tagline}</p>
          <p className="mt-3 text-sm text-paper/80">{store.location}</p>
        </div>
        <div className="text-sm">
          <p className="font-medium">Shop</p>
          <div className="mt-3 flex flex-col gap-2 text-paper/85">
            <Link href="/shop">All products</Link>
            <Link href="/shop?category=Hardware%20%26%20Tools">Hardware & Tools</Link>
            <Link href="/shop?category=Home%20Decor">Home Decor</Link>
            <Link href="/shop?category=Lighting">Lighting</Link>
            <Link href="/tips">Builder Tips</Link>
          </div>
        </div>
        <div className="text-sm">
          <p className="font-medium">Help</p>
          <div className="mt-3 flex flex-col gap-2 text-paper/85">
            <Link href="/shipping">Shipping</Link>
            <Link href="/returns">Returns</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/about">About</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

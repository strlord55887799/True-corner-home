import Link from "next/link";
import { FooterSignup } from "@/components/FooterSignup";
import { SocialLinks } from "@/components/SocialLinks";
import { categoryPages } from "@/lib/category-seo";
import { store } from "@/lib/catalog";
import { supportEmail } from "@/lib/site";

export function Footer() {
  const categories = categoryPages.filter((page) => page.category && !page.subcategory);
  return (
    <>
    <FooterSignup />
    <footer className="border-t border-line bg-forest text-paper">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="font-serif text-2xl">True Corner Home</p>
          <p className="mt-2 text-sm text-paper/80">{store.tagline}</p>
          <p className="mt-3 text-sm text-paper/80">
            <a href={`mailto:${supportEmail()}`} className="underline">
              {supportEmail()}
            </a>
          </p>
          <SocialLinks />
        </div>
        <div className="text-sm">
          <p className="font-medium">Shop</p>
          <div className="mt-3 flex flex-col gap-2 text-paper/85">
            <Link href="/shop">All products</Link>
            <Link href="/shop-this-look">Shop this look</Link>
            {categories.map((page) => (
              <Link key={page.path} href={page.path}>
                {page.h1}
              </Link>
            ))}
            <Link href="/guides">Guides</Link>
            <Link href="/tips">Builder Tips</Link>
          </div>
        </div>
        <div className="text-sm">
          <p className="font-medium">Help</p>
          <div className="mt-3 flex flex-col gap-2 text-paper/85">
            <Link href="/shipping">Shipping</Link>
            <Link href="/returns">Returns</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms of Service</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/about">About</Link>
            <a href="https://www.trustpilot.com/review/truecornerhome.com" target="_blank" rel="noopener noreferrer">Trustpilot</a>
          </div>
        </div>
      </div>
    </footer>
    </>
  );
}

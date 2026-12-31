import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { CartProvider } from "@/components/CartProvider";
import { DemoBanner } from "@/components/DemoBanner";
import { Footer } from "@/components/Footer";
import { GoogleTags } from "@/components/GoogleTags";
import { MetaPixel } from "@/components/MetaPixel";
import { Header } from "@/components/Header";
import { SignupPopup } from "@/components/SignupPopup";
import { money, store } from "@/lib/catalog";
import { SITE_NAME, pageMetadata, siteUrl, supportEmail } from "@/lib/site";
import { socialSameAs } from "@/lib/social";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const sourceSans = Source_Sans_3({
  variable: "--font-source",
  subsets: ["latin"],
});

const home = pageMetadata({
  title: "Affordable Home Goods & Decor | True Corner Home",
  description:
    "Shop affordable home goods online: kitchen gadgets, home decor, storage, cleaning supplies and hardware. Free shipping on orders over $45.",
  path: "/",
  absoluteTitle: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: home.description,
  alternates: home.alternates,
  openGraph: home.openGraph,
  twitter: home.twitter,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <meta name="google-site-verification" content="AQprABNa6WtdGJczKdEMB7PioxKTRoPc7GPEv67qZes" />
        <meta name="p:domain_verify" content="9ed79354cff0b7db154d9202c869311b" />
        <meta name="trustpilot-one-time-domain-verification-id" content="0557b17b-5ef1-4c0e-8184-e02d55584579" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  name: SITE_NAME,
                  url: siteUrl(),
                  logo: `${siteUrl()}/og.jpg`,
                  sameAs: socialSameAs(),
                  contactPoint: {
                    "@type": "ContactPoint",
                    contactType: "customer support",
                    email: supportEmail(),
                  },
                },
                {
                  "@type": "WebSite",
                  name: SITE_NAME,
                  url: siteUrl(),
                  potentialAction: {
                    "@type": "SearchAction",
                    target: `${siteUrl()}/shop?q={search_term_string}`,
                    "query-input": "required name=search_term_string",
                  },
                },
              ],
            }),
          }}
        />
      </head>
      <body className={`${fraunces.variable} ${sourceSans.variable} antialiased`}>
        <GoogleTags />
        {/^\d+$/.test((process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "").trim()) ? <MetaPixel /> : null}
        <CartProvider>
          <AnnouncementBar shippingLabel={`Free shipping on orders of ${money(store.freeShippingOver)} or more.`} />
          <DemoBanner />
          <Header />
          <main>{children}</main>
          <Footer />
          <SignupPopup />
        </CartProvider>
      </body>
    </html>
  );
}

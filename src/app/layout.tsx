import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { CartProvider } from "@/components/CartProvider";
import { DemoBanner } from "@/components/DemoBanner";
import { EmailSignup } from "@/components/EmailSignup";
import { Footer } from "@/components/Footer";
import { GoogleTags } from "@/components/GoogleTags";
import { Header } from "@/components/Header";
import { SignupPopup } from "@/components/SignupPopup";
import { SITE_NAME, pageMetadata, siteUrl } from "@/lib/site";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const sourceSans = Source_Sans_3({
  variable: "--font-source",
  subsets: ["latin"],
});

export const dynamic = "force-dynamic";

const home = pageMetadata({
  title: "True Corner Home",
  description: "Practical home fixes from True Corner Home. Small organization products and simple DIY supplies.",
  path: "/",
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
      </head>
      <body className={`${fraunces.variable} ${sourceSans.variable} antialiased`}>
        <GoogleTags />
        <CartProvider>
          <AnnouncementBar />
          <DemoBanner />
          <Header />
          <main>{children}</main>
          <EmailSignup />
          <Footer />
          <SignupPopup />
        </CartProvider>
      </body>
    </html>
  );
}

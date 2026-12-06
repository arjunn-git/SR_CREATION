import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import { storeName, storeUrl, storeInstagramUrl, storePhone, storeAppleIcon } from "@/lib/config/store-brand";
import { structuredData } from "@/lib/config/storefront-seo";
import "./globals.css";
import "./storefront.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const atelier = Playfair_Display({
  variable: "--font-atelier",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: "500",
  display: "swap",
});

const description = "Shop festive lehengas, party wear, casual outfits and custom uniforms from Shri Radha Creation in Agra.";

export const metadata: Metadata = {
  metadataBase: new URL(storeUrl),
  title: {
    default: "Shri Radha Creation | Fashion & Uniforms in Agra",
    template: "%s | Shri Radha Creation",
  },
  description,
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: storeUrl,
    siteName: storeName,
    title: "Shri Radha Creation | Fashion & Uniforms in Agra",
    description,
    images: [{ url: "/images/atelier/social.jpg", width: 1200, height: 630, alt: "Gold embroidery on a burgundy lehenga" }],
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: { url: "/storefront-icon", sizes: "any" }, apple: storeAppleIcon },
};

const rootStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${storeUrl}/#organization`,
      name: storeName,
      alternateName: "S R Creation",
      url: storeUrl,
      sameAs: [storeInstagramUrl],
      contactPoint: {
        "@type": "ContactPoint",
        telephone: storePhone,
        contactType: "Customer Support",
        availableLanguage: ["English", "Hindi"],
      },
    },
    {
      "@type": "WebSite",
      "@id": `${storeUrl}/#website`,
      url: storeUrl,
      name: storeName,
      publisher: { "@id": `${storeUrl}/#organization` },
    },
  ],
};

import { MarketProvider } from "@/lib/context/MarketContext";
import { CartProvider } from "@/lib/context/CartContext";
import { WishlistProvider } from "@/lib/context/WishlistContext";
import { StoreAnalytics } from "@/components/analytics/StoreAnalytics";
import { StorefrontSupport } from "@/components/layout/StorefrontSupport";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${atelier.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#FAF7F2] text-[#1F1215] selection:bg-[#7C1D32] selection:text-[#FAF7F2]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: structuredData(rootStructuredData) }}
        />
        <StoreAnalytics />
        <MarketProvider>
          <CartProvider>
            <WishlistProvider>
              {children}
              <Suspense fallback={null}><StorefrontSupport /></Suspense>
            </WishlistProvider>
          </CartProvider>
        </MarketProvider>
      </body>
    </html>
  );
}

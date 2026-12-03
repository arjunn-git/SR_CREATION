import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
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
});

const atelier = Playfair_Display({
  variable: "--font-atelier",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: "500",
  display: "swap",
});

const baseUrl = "https://one-store-gray.vercel.app";
const description = "Shop festive lehengas, party wear, casual outfits and custom uniforms from Shri Radha Creation in Agra.";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Shri Radha Creation | Fashion & Uniforms in Agra",
    template: "%s | Shri Radha Creation",
  },
  description,
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: baseUrl,
    siteName: "Shri Radha Creation",
    title: "Shri Radha Creation | Fashion & Uniforms in Agra",
    description,
    images: [{ url: "/images/atelier/social.jpg", width: 1200, height: 630, alt: "Gold embroidery on a burgundy lehenga" }],
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/favicons/home.svg" },
};

const rootStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${baseUrl}/#organization`,
      name: "Shri Radha Creation",
      alternateName: "S R Creation",
      url: baseUrl,
      sameAs: ["https://www.instagram.com/shriradhacreation0907/"],
      contactPoint: {
        "@type": "ContactPoint",
        email: "onestore.auth@gmail.com",
        contactType: "Customer Support",
        availableLanguage: ["English", "Hindi"],
      },
    },
    {
      "@type": "WebSite",
      "@id": `${baseUrl}/#website`,
      url: baseUrl,
      name: "Shri Radha Creation",
      publisher: { "@id": `${baseUrl}/#organization` },
    },
  ],
};

import { MarketProvider } from "@/lib/context/MarketContext";
import { CartProvider } from "@/lib/context/CartContext";
import { WishlistProvider } from "@/lib/context/WishlistContext";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { DynamicFaviconManager } from "@/components/layout/DynamicFaviconManager";
import { AIAssistantWidget } from "@/components/ai/AIAssistantWidget";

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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(rootStructuredData) }}
        />
        <GoogleAnalytics />
        <DynamicFaviconManager />
        <MarketProvider>
          <CartProvider>
            <WishlistProvider>
              {children}
              <AIAssistantWidget />
            </WishlistProvider>
          </CartProvider>
        </MarketProvider>
      </body>
    </html>
  );
}

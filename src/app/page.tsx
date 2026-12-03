import { cookies } from "next/headers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Hero3DStage } from "@/components/storefront/Hero3DStage";
import {
  GsapHomeWrapper,
  GsapMarqueeRibbon,
} from "@/components/storefront/GsapHomeShowcase";
import { getProducts } from "@/lib/services/products";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  MapPin,
  ExternalLink,
  Scissors,
} from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shri Radha Creation (S R Creation) — Uniforms, Casuals, Lehengas & Party Wear",
  description:
    "Manufacturer of every college uniform, school uniform, casual dresses, co-ord sets, jeans, lehengas, party wear, and handmade bandarwar. Visit our Agra outlets at Sanjay Place & Raja Ki Mandi.",
  alternates: {
    canonical: "https://shriradhacreation.com",
    languages: {
      "en-IN": "https://shriradhacreation.com/?country=IN",
      "en-GB": "https://shriradhacreation.com/?country=UK",
    },
  },
};

export default async function Home() {
  const cookieStore = await cookies();
  const rawMarket = cookieStore.get("one_store_market")?.value;
  const market = (rawMarket === "GB" ? "GB" : "IN") as "IN" | "GB";

  const featuredProducts = await getProducts({ featuredOnly: true, market });

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <Header />

      <GsapHomeWrapper>
        <main className="flex-1">
          {/* Editorial Atelier Hero Section */}
          <section className="relative overflow-hidden py-12 sm:py-20 md:py-24 px-4 md:px-8">
            <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[420px] w-[720px] rounded-full bg-[#7C1D32]/10 blur-[120px]" />

            <div className="relative max-w-6xl mx-auto flex flex-col items-center text-center">
              <div className="gsap-hero-stagger inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFFFF] border border-[#7C1D32]/40 text-xs font-medium text-[#1F1215] mb-6 shadow-md">
                <Sparkles className="h-3.5 w-3.5 text-[#7C1D32]" />
                <span className="text-[#7C1D32] font-semibold uppercase tracking-wider">
                  Agra&apos;s Trusted Manufacturer &amp; Boutique
                </span>
                <span className="text-[#6B5B5E]">•</span>
                <span>
                  Use <strong className="font-mono text-[#1F1215] bg-[#FAF7F2] px-2 py-0.5 rounded border border-[#7C1D32]/30">LAUNCH10</strong> for 10% off
                </span>
              </div>

              <h1 className="gsap-hero-stagger text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#1F1215] max-w-4xl leading-[1.1] [text-wrap:balance]">
                Shri Radha Creation, <br className="hidden sm:inline" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1F1215] via-[#7C1D32] to-[#1F1215]">
                  Crafted for Every Occasion.
                </span>
              </h1>

              <p className="gsap-hero-stagger mt-6 text-sm sm:text-base md:text-lg text-[#6B5B5E] max-w-2xl leading-relaxed [text-wrap:balance]">
                Direct manufacturer of College &amp; School Uniforms, Casual Dresses, Co-ord Sets, Jeans,
                Lehengas, Party Wear &amp; Handmade Bandarwar. Visit our Agra outlets at Sanjay Place &amp; Raja Ki Mandi.
              </p>

              <div className="gsap-hero-stagger mt-8 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                <Link
                  href="/products"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#7C1D32] text-[#FFFFFF] font-bold text-sm hover:bg-[#5E1425] hover:scale-[1.02] transition-all flex items-center justify-center gap-2 shadow-xl shadow-[#7C1D32]/20"
                >
                  <span>Shop Full Collection</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/categories"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#FFFFFF] text-[#1F1215] border border-[#E8E0D5] font-semibold text-sm hover:border-[#7C1D32] hover:text-[#7C1D32] transition-all flex items-center justify-center shadow-md"
                >
                  <span>Browse Uniforms &amp; Ethnic Wear</span>
                </Link>
              </div>

              <div className="gsap-hero-stagger w-full">
                <Hero3DStage />
              </div>

              <div className="gsap-hero-stagger mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left w-full max-w-4xl border-t border-[#E8E0D5]/60 pt-8">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-[#7C1D32] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-[#1F1215]">Direct Manufacturer</h3>
                    <p className="text-xs text-[#6B5B5E] mt-0.5 leading-relaxed">
                      Every college &amp; school uniform, casual dress, and custom order crafted in-house.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[#7C1D32] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-[#1F1215]">2 Agra Retail Outlets</h3>
                    <p className="text-xs text-[#6B5B5E] mt-0.5 leading-relaxed">
                      Sanjay Place, Agra &amp; TRUPRINT, 29/08, Raja Ki Mandi, Agra.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Scissors className="h-5 w-5 text-[#7C1D32] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-[#1F1215]">Custom &amp; Bulk Orders</h3>
                    <p className="text-xs text-[#6B5B5E] mt-0.5 leading-relaxed">
                      Bespoke sizing, institutional uniform contracts, and handmade festive bandarwar.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <GsapMarqueeRibbon />

          {/* Featured Products Grid */}
          <section className="py-16 sm:py-20 px-4 md:px-8 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#7C1D32]">
                  Curated Atelier
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1F1215] mt-1">
                  Featured Collections
                </h2>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#7C1D32] hover:text-[#1F1215] transition-colors"
              >
                <span>View All Products</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="gsap-cards-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <div key={product.id} className="gsap-scroll-card">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </section>

          {/* Agra Retail Outlets & Social Section */}
          <section className="gsap-outlets-section border-t border-[#E8E0D5] bg-[#FFFFFF]/40 py-16 px-4 md:px-8">
            <div className="max-w-6xl mx-auto">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#7C1D32]">
                  Visit Us In Person
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1F1215] mt-2">
                  Our Agra Retail Outlets
                </h2>
                <p className="text-sm text-[#6B5B5E] mt-2">
                  Experience our fabric quality, custom uniform fittings, and festive lehenga &amp; party wear collections at either of our Agra stores.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="gsap-outlet-card rounded-2xl border border-[#E8E0D5] bg-[#FAF7F2] p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF] border border-[#7C1D32]/30 text-xs font-semibold text-[#7C1D32] mb-4">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>Outlet 1</span>
                    </div>
                    <h3 className="text-xl font-bold text-[#1F1215]">Sanjay Place, Agra</h3>
                    <p className="text-sm text-[#6B5B5E] mt-2 leading-relaxed">
                      Our flagship retail showroom for college &amp; school uniforms, casual co-ord sets, jeans, and party wear.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#E8E0D5]/60 flex items-center justify-between text-xs text-[#6B5B5E]">
                    <span>Sanjay Place, Agra, Uttar Pradesh</span>
                    <Link href="/support" className="text-[#7C1D32] font-semibold hover:underline">
                      Contact Store →
                    </Link>
                  </div>
                </div>

                <div className="gsap-outlet-card rounded-2xl border border-[#E8E0D5] bg-[#FAF7F2] p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF] border border-[#7C1D32]/30 text-xs font-semibold text-[#7C1D32] mb-4">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>Outlet 2</span>
                    </div>
                    <h3 className="text-xl font-bold text-[#1F1215]">Raja Ki Mandi, Agra</h3>
                    <p className="text-sm text-[#6B5B5E] mt-2 leading-relaxed">
                      TRUPRINT, 29/08, Raja Ki Mandi, Agra — featuring lehengas, handmade bandarwar, and customized bulk orders.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#E8E0D5]/60 flex items-center justify-between text-xs text-[#6B5B5E]">
                    <span>TRUPRINT, 29/08, Raja Ki Mandi, Agra</span>
                    <a
                      href="https://www.instagram.com/shriradhacreation0907/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#7C1D32] font-semibold hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>@shriradhacreation0907</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </GsapHomeWrapper>

      <Footer />
    </div>
  );
}

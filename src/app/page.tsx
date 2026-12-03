import { cookies } from "next/headers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Hero3DStage } from "@/components/storefront/Hero3DStage";
import { getProducts } from "@/lib/services/products";
import Link from "next/link";
import { ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";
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
    <div className="min-h-screen flex flex-col bg-[#14060A]">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-[#4A1828] py-10 sm:py-16 md:py-24 px-3 sm:px-4 md:px-8">
          <div className="max-w-6xl mx-auto flex flex-col items-center text-center">
            {/* Promotional launch ribbon */}
            <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3 sm:px-4 py-1.5 rounded-2xl sm:rounded-full bg-[#2B0B16] border border-[#F59E0B]/40 text-xs font-medium text-[#FFFFFF] mb-6 shadow-md text-center">
              <span className="flex h-2 w-2 rounded-full bg-[#F59E0B] animate-ping" />
              <span className="text-[#F59E0B] font-semibold">Special Launch Offer:</span>
              <span>Use code <strong className="font-mono text-[#FFFFFF] bg-[#14060A] px-2 py-0.5 rounded border border-[#F59E0B]/30">LAUNCH10</strong> for 10% off</span>
            </div>

            <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#FFFFFF] max-w-4xl leading-[1.12] [text-wrap:balance]">
              Shri Radha Creation, <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#F59E0B] to-[#FFFFFF]">
                Crafted for Every Occasion.
              </span>
            </h1>

            <p className="mt-6 text-sm sm:text-base md:text-lg text-[#D6B8C0] max-w-2xl leading-relaxed [text-wrap:balance]">
              Direct manufacturer of College &amp; School Uniforms, Casual Dresses, Co-ord Sets, Jeans,
              Lehengas, Party Wear &amp; Handmade Bandarwar. Visit our Agra outlets at Sanjay Place &amp; Raja Ki Mandi.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
              <Link
                href="/products"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#F59E0B] text-[#14060A] font-bold text-sm hover:bg-[#FFFFFF] hover:scale-105 transition-all flex items-center justify-center gap-2 shadow-xl shadow-[#F59E0B]/20"
              >
                <span>Shop Full Collection</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#2B0B16] text-[#FDFBF7] border border-[#4A1828] font-semibold text-sm hover:border-[#F59E0B] hover:text-[#F59E0B] hover:scale-105 transition-all flex items-center justify-center shadow-md"
              >
                <span>Browse Uniforms &amp; Ethnic Wear</span>
              </Link>
            </div>

            {/* 3D Interactive Floating Dual-Market Stage */}
            <Hero3DStage />

            {/* Customer Value Propositions (Marketing Features) */}
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left w-full max-w-4xl border-t border-[#4A1828]/60 pt-8">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-[#F59E0B] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[#FFFFFF]">Direct Manufacturer</h3>
                  <p className="text-xs text-[#D6B8C0] mt-0.5 leading-relaxed">
                    Every college &amp; school uniform, casual dress, and custom order crafted in-house.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-[#F59E0B] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[#FFFFFF]">2 Agra Retail Outlets</h3>
                  <p className="text-xs text-[#D6B8C0] mt-0.5 leading-relaxed">
                    Sanjay Place, Agra &amp; TRUPRINT, 29/08, Raja Ki Mandi, Agra.
                  </p>
                </div>
              </div>
                <div>
                  <h3 className="text-sm font-bold text-[#FFFFFF]">14-Day Risk-Free Returns</h3>
                  <p className="text-xs text-[#D6B8C0] mt-0.5 leading-relaxed">
                    Try your flagship gear at home. Enjoy zero-hassle doorstep pickup and prompt refund.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-[#F59E0B] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[#FFFFFF]">Zero Hidden Import Duties</h3>
                  <p className="text-xs text-[#D6B8C0] mt-0.5 leading-relaxed">
                    All taxes, customs clearance, and insured express delivery are included at checkout.
                  </p>
                </div>
              </div>
            </div>

            {/* Social Proof & Customer Trust Bar */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs text-[#D6B8C0] bg-[#2B0B16]/30 px-4 sm:px-6 py-2.5 rounded-2xl sm:rounded-full border border-[#4A1828] text-center max-w-full">
              <span className="text-amber-400 font-bold tracking-wider">★★★★★</span>
              <span className="text-[#FFFFFF] font-semibold">4.9/5 Customer Satisfaction</span>
              <span className="hidden sm:inline">•</span>
              <span>Trusted by 2,400+ creators across India &amp; the UK</span>
            </div>
          </div>
        </section>

        {/* Featured Products Section */}
        <section className="py-20 px-4 md:px-8 border-b border-[#4A1828]">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#F59E0B]">
                  Flagship Releases
                </span>
                <h2 className="text-2xl md:text-3xl font-bold text-[#FFFFFF] mt-1">
                  Featured Products
                </h2>
              </div>
              <Link
                href="/products"
                className="mt-4 md:mt-0 text-sm font-medium text-[#F59E0B] hover:text-[#FFFFFF] flex items-center gap-1 transition-colors"
              >
                View complete catalog <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>

        {/* Featured Categories Preview */}
        <section className="py-20 px-4 md:px-8 border-b border-[#4A1828]">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#F59E0B]">
                  Curated Categories
                </span>
                <h2 className="text-2xl md:text-3xl font-bold text-[#FFFFFF] mt-1">
                  Engineered Essentials
                </h2>
              </div>
              <Link
                href="/categories"
                className="mt-4 md:mt-0 text-sm font-medium text-[#F59E0B] hover:text-[#FFFFFF] flex items-center gap-1 transition-colors"
              >
                View all categories <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: "Precision Audio",
                  desc: "Studio-calibrated wireless acoustics and monitors.",
                  slug: "audio-gear",
                },
                {
                  title: "Minimalist Carry",
                  desc: "Weatherproof engineered packs and everyday carry.",
                  slug: "travel-carry",
                },
                {
                  title: "Horology",
                  desc: "Contemporary mechanical & chronograph timepieces.",
                  slug: "timepieces",
                },
              ].map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/categories/${cat.slug}`}
                  className="group relative p-8 rounded-2xl bg-[#2B0B16]/40 border border-[#4A1828] hover:border-[#F59E0B] hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#F59E0B]/15 transition-all duration-300 flex flex-col justify-between min-h-[220px]"
                >
                  <div>
                    <h3 className="text-xl font-bold text-[#FFFFFF] group-hover:text-[#F59E0B] transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-[#D6B8C0] mt-2 leading-relaxed">{cat.desc}</p>
                  </div>
                  <div className="text-xs font-semibold text-[#F59E0B] flex items-center gap-1.5 mt-6">
                    Browse Selection <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-2 transition-transform duration-300" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

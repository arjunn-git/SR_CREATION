import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import Link from "next/link";
import { Sparkles, Shield, Compass, ArrowRight } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Shri Radha Creation — Engineered Lifestyle, Precision & Craft",
  description:
    "Learn about Shri Radha Creation's vision: studio-grade acoustics, CNC-machined workspace tools, and surgical steel horology curated for customers in India and the UK.",
  alternates: {
    canonical: "https://shriradhacreation.com/about",
  },
  openGraph: {
    title: "About Shri Radha Creation — Engineered Lifestyle, Precision & Craft",
    description: "Curated dual-market commerce connecting India and the United Kingdom.",
    url: "https://shriradhacreation.com/about",
    type: "website",
  },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <Header />

      <main className="flex-1 py-16 px-4 md:px-8">
        <div className="max-w-4xl mx-auto space-y-16">
          {/* Hero */}
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFFFFF] border border-[#E8E0D5] text-xs font-medium text-[#7C1D32]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>The Shri Radha Creation Philosophy</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold text-[#1F1215] tracking-tight">
              Engineered for Discerning Tastes.
            </h1>
            <p className="text-base text-[#6B5B5E] max-w-2xl mx-auto leading-relaxed">
              We started Shri Radha Creation with a singular thesis: everyday carry, wireless acoustics, and
              horology should be custom-engineered with zero superfluous ornament and manufactured to
              uncompromising specifications.
            </p>
          </div>

          {/* Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-[#FFFFFF]/40 border border-[#E8E0D5] space-y-3">
              <Compass className="h-8 w-8 text-[#7C1D32]" />
              <h3 className="text-lg font-bold text-[#1F1215]">Direct Manufacturing</h3>
              <p className="text-xs text-[#6B5B5E] leading-relaxed">
                By maintaining direct supplier partnerships with ISO-certified production lines, we
                eliminate traditional distributor markups.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-[#FFFFFF]/40 border border-[#E8E0D5] space-y-3">
              <Shield className="h-8 w-8 text-[#7C1D32]" />
              <h3 className="text-lg font-bold text-[#1F1215]">Authentic Quality</h3>
              <p className="text-xs text-[#6B5B5E] leading-relaxed">
                Every model in our catalogue undergoes 3-stage stress testing before dispatch, backed
                by a full 1-year replacement warranty.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-[#FFFFFF]/40 border border-[#E8E0D5] space-y-3">
              <Sparkles className="h-8 w-8 text-[#7C1D32]" />
              <h3 className="text-lg font-bold text-[#1F1215]">Dual Market Logistics</h3>
              <p className="text-xs text-[#6B5B5E] leading-relaxed">
                Seamless fulfillment in INR (₹) across India and GBP (£) across the UK, with all
                duties and taxes completely prepaid.
              </p>
            </div>
          </div>

          {/* CTA Banner */}
          <div className="p-10 rounded-3xl bg-[#FFFFFF] border border-[#E8E0D5] text-center space-y-4">
            <h2 className="text-2xl font-bold text-[#1F1215]">Ready to experience Shri Radha Creation?</h2>
            <p className="text-xs text-[#6B5B5E] max-w-md mx-auto">
              Explore our current releases or create your account for priority access to upcoming
              limited editions.
            </p>
            <div className="pt-2 flex justify-center gap-4">
              <Link
                href="/products"
                className="px-6 py-3 rounded-xl bg-[#7C1D32] text-[#FAF7F2] font-semibold text-xs hover:bg-[#FFFFFF] transition-all flex items-center gap-2"
              >
                <span>Browse Products</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

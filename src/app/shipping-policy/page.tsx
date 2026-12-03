import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Truck, ShieldCheck, Clock } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping & Delivery in India",
  description:
    "Shipping rates, delivery estimates and order tracking for Shri Radha Creation orders in India.",
  alternates: {
    canonical: "https://one-store-gray.vercel.app/shipping-policy",
  },
  openGraph: {
    title: "Shipping & Fulfillment Policy — Shri Radha Creation",
    description: "Shipping and delivery for orders within India.",
    url: "https://one-store-gray.vercel.app/shipping-policy",
    type: "website",
  },
};

export default function ShippingPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <Header />

      <main className="flex-1 py-16 px-4 md:px-8">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Header */}
          <div className="border-b border-[#E8E0D5] pb-6 space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#7C1D32]">
              Logistics Framework
            </span>
            <h1 className="text-3xl md:text-5xl font-extrabold text-[#1F1215] tracking-tight">
              Shipping &amp; Fulfillment Policy
            </h1>
            <p className="text-xs md:text-sm text-[#6B5B5E]">
              Our online store currently delivers within India.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-[#FFFFFF]/40 border border-[#E8E0D5] space-y-2">
              <Clock className="h-6 w-6 text-[#7C1D32]" />
              <h3 className="text-base font-bold text-[#1F1215]">Processing Time</h3>
              <p className="text-xs text-[#6B5B5E] leading-relaxed">
                Orders undergo quality inspection and are dispatched within 24 business hours.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#FFFFFF]/40 border border-[#E8E0D5] space-y-2">
              <Truck className="h-6 w-6 text-[#7C1D32]" />
              <h3 className="text-base font-bold text-[#1F1215]">India Express Air</h3>
              <p className="text-xs text-[#6B5B5E] leading-relaxed">
                3 to 5 business days transit across metro &amp; tier 1/2 Indian PIN codes via air
                express.
              </p>
            </div>


          </div>

          {/* Detailed Policy Text */}
          <div className="prose prose-invert max-w-none text-xs md:text-sm text-[#6B5B5E] space-y-6 leading-relaxed">
            <h2 className="text-lg font-bold text-[#1F1215]">Shipping costs</h2>
            <p>Standard delivery is ₹250. Orders of ₹5,000 or more qualify for free delivery.</p>

            <h2 className="text-lg font-bold text-[#1F1215]">Track your order</h2>
            <p>
              When your order ships, you can check its tracking details in{" "}
              <a href="/orders" className="text-[#7C1D32] underline">
                Order Tracking Portal
              </a>
              .
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

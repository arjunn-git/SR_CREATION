import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions — Shri Radha Creation",
  description:
    "Legal terms and commercial conditions governing orders, guarantees, returns, and digital services across India and the United Kingdom.",
  alternates: {
    canonical: "https://shriradhacreation.com/terms",
  },
  openGraph: {
    title: "Terms & Conditions — Shri Radha Creation",
    description: "Terms of service and digital sales agreements for Shri Radha Creation.",
    url: "https://shriradhacreation.com/terms",
    type: "website",
  },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#14060A]">
      <Header />

      <main className="flex-1 py-16 px-4 md:px-8">
        <div className="max-w-4xl mx-auto space-y-10">
          <div className="border-b border-[#4A1828] pb-6 space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#F59E0B]">
              Legal Agreement
            </span>
            <h1 className="text-3xl md:text-5xl font-extrabold text-[#FFFFFF] tracking-tight">
              Terms &amp; Conditions
            </h1>
            <p className="text-xs md:text-sm text-[#D6B8C0]">
              Terms governing the purchase of goods and use of the Shri Radha Creation digital platform.
            </p>
          </div>

          <div className="prose prose-invert max-w-none text-xs md:text-sm text-[#D6B8C0] space-y-6 leading-relaxed">
            <h2 className="text-lg font-bold text-[#FFFFFF]">1. Agreement to Terms</h2>
            <p>
              By accessing or using Shri Radha Creation, creating an account, or placing an order, you agree to
              be bound by these Terms and Conditions and our Privacy Policy.
            </p>

            <h2 className="text-lg font-bold text-[#FFFFFF]">2. Dual Market Pricing &amp; Currency</h2>
            <p>
              Prices displayed in Indian Rupees (INR ₹) apply to domestic deliveries in India. Prices
              displayed in British Pounds (GBP £) apply to domestic deliveries in the United Kingdom.
              Shri Radha Creation reserves the right to adjust catalogue pricing to reflect changes in
              manufacturing, supplier costs, or currency fluctuations prior to order confirmation.
            </p>

            <h2 className="text-lg font-bold text-[#FFFFFF]">3. Order Acceptance &amp; Inventory</h2>
            <p>
              Receipt of an order confirmation does not signify our final acceptance of your order.
              Shri Radha Creation reserves the right at any time after receipt of your order to accept or
              decline your order for reasonable operational causes, including inventory stockouts or
              suspected fraudulent transactions.
            </p>

            <h2 className="text-lg font-bold text-[#FFFFFF]">4. Governing Law</h2>
            <p>
              For transactions in India, these terms are governed by the laws of India. For
              transactions in the United Kingdom, these terms are governed by the laws of England and
              Wales.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

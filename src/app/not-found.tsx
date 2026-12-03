import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AlertTriangle, Home, ShoppingBag } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "404 — Page Not Found",
  description: "The requested page could not be located in the Shri Radha Creation catalogue.",
  icons: {
    icon: "/favicons/error.svg",
  },
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1F1215]">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-[#FFFFFF]/50 border border-[#E8E0D5] rounded-3xl p-8 sm:p-10 shadow-2xl backdrop-blur-xl text-center space-y-6">
          <div className="h-16 w-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
            <AlertTriangle className="h-8 w-8" />
          </div>

          <div className="space-y-2">
            <div className="text-4xl font-black text-[#1F1215] tracking-tight">404</div>
            <h1 className="text-lg font-bold text-[#1F1215]">Page Not Found</h1>
            <p className="text-xs text-[#6B5B5E] leading-relaxed">
              The page or resource you are looking for does not exist or may have been relocated.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#7C1D32] hover:bg-[#FFFFFF] text-[#FAF7F2] font-bold text-xs transition-all shadow-md shadow-[#7C1D32]/10 flex items-center justify-center gap-2"
            >
              <Home className="h-4 w-4" />
              <span>Return Home</span>
            </Link>
            <Link
              href="/products"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#FFFFFF] hover:bg-[#7C1D32] hover:text-[#FAF7F2] text-[#7C1D32] border border-[#E8E0D5] font-semibold text-xs transition-all flex items-center justify-center gap-2"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Browse Products</span>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

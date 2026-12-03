import Link from "next/link";
import { ShieldCheck, Truck, RotateCcw, Headphones } from "lucide-react";
import { OneStoreLogo } from "@/components/brand/OneStoreLogo";

export function Footer() {
  return (
    <footer className="w-full border-t border-[#E8E0D5] bg-[#FAF7F2] text-[#6B5B5E] text-sm mt-auto">
      {/* Guarantees banner */}
      <div className="border-b border-[#E8E0D5] py-8 px-4 md:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#FFFFFF] text-[#7C1D32] border border-[#E8E0D5]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold text-[#1F1215] text-xs uppercase tracking-wider">
                Authentic Quality
              </div>
              <div className="text-xs text-[#6B5B5E]">Vetted supplier inventory</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#FFFFFF] text-[#7C1D32] border border-[#E8E0D5]">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold text-[#1F1215] text-xs uppercase tracking-wider">
                India &amp; UK Logistics
              </div>
              <div className="text-xs text-[#6B5B5E]">Real-time tracked dispatch</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#FFFFFF] text-[#7C1D32] border border-[#E8E0D5]">
              <RotateCcw className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold text-[#1F1215] text-xs uppercase tracking-wider">
                Protected Returns
              </div>
              <div className="text-xs text-[#6B5B5E]">Hassle-free 14-day policy</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#FFFFFF] text-[#7C1D32] border border-[#E8E0D5]">
              <Headphones className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold text-[#1F1215] text-xs uppercase tracking-wider">
                Dedicated Support
              </div>
              <div className="text-xs text-[#6B5B5E]">Prompt customer assistance</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer navigation */}
      <div className="max-w-7xl mx-auto px-4 py-12 md:px-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-1 sm:col-span-2">
          <div className="mb-3">
            <OneStoreLogo variant="primary" size="sm" layout="horizontal" />
          </div>
          <p className="text-xs leading-relaxed max-w-sm mb-4">
            A bespoke, high-performance commerce platform engineered for selective shoppers in India
            and the United Kingdom. Powered by modern Next.js and Supabase architecture.
          </p>
          <div className="text-xs text-[#6B5B5E]">
            Currencies supported: <span className="text-[#1F1215]">INR (₹)</span> and{" "}
            <span className="text-[#1F1215]">GBP (£)</span>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold text-[#1F1215] uppercase tracking-wider mb-3">
            Catalog
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/products" className="hover:text-[#7C1D32] transition-colors">
                All Products
              </Link>
            </li>
            <li>
              <Link href="/categories" className="hover:text-[#7C1D32] transition-colors">
                Categories
              </Link>
            </li>
            <li>
              <Link href="/offers" className="hover:text-[#7C1D32] transition-colors">
                Promotions
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold text-[#1F1215] uppercase tracking-wider mb-3">
            Customer Area
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/account" className="hover:text-[#7C1D32] transition-colors">
                My Account
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-[#7C1D32] transition-colors">
                Order Tracking
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="hover:text-[#7C1D32] transition-colors">
                Wishlist
              </Link>
            </li>
            <li>
              <Link href="/support" className="hover:text-[#7C1D32] transition-colors">
                Support &amp; FAQ
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold text-[#1F1215] uppercase tracking-wider mb-3">
            Policies
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/shipping-policy" className="hover:text-[#7C1D32] transition-colors">
                Shipping Policy
              </Link>
            </li>
            <li>
              <Link href="/returns-policy" className="hover:text-[#7C1D32] transition-colors">
                Returns &amp; Refunds
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-[#7C1D32] transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-[#7C1D32] transition-colors">
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#E8E0D5] py-6 px-4 md:px-8 text-center text-xs text-[#6B5B5E]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© 2026 Shri Radha Creation. All rights reserved.</p>
          <p className="text-[11px] text-[#6B5B5E]">
            Curated flagship commerce engineered for India (INR ₹) &amp; the United Kingdom (GBP £).
          </p>
        </div>
      </div>
    </footer>
  );
}

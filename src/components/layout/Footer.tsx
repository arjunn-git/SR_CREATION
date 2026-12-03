import Link from "next/link";
import { ShieldCheck, Truck, RotateCcw, Headphones } from "lucide-react";
import { OneStoreLogo } from "@/components/brand/OneStoreLogo";

export function Footer() {
  return (
    <footer className="w-full border-t border-[#4A1828] bg-[#14060A] text-[#D6B8C0] text-sm mt-auto">
      {/* Guarantees banner */}
      <div className="border-b border-[#4A1828] py-8 px-4 md:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#2B0B16] text-[#F59E0B] border border-[#4A1828]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold text-[#FFFFFF] text-xs uppercase tracking-wider">
                Authentic Quality
              </div>
              <div className="text-xs text-[#D6B8C0]">Vetted supplier inventory</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#2B0B16] text-[#F59E0B] border border-[#4A1828]">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold text-[#FFFFFF] text-xs uppercase tracking-wider">
                India &amp; UK Logistics
              </div>
              <div className="text-xs text-[#D6B8C0]">Real-time tracked dispatch</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#2B0B16] text-[#F59E0B] border border-[#4A1828]">
              <RotateCcw className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold text-[#FFFFFF] text-xs uppercase tracking-wider">
                Protected Returns
              </div>
              <div className="text-xs text-[#D6B8C0]">Hassle-free 14-day policy</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#2B0B16] text-[#F59E0B] border border-[#4A1828]">
              <Headphones className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold text-[#FFFFFF] text-xs uppercase tracking-wider">
                Dedicated Support
              </div>
              <div className="text-xs text-[#D6B8C0]">Prompt customer assistance</div>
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
          <div className="text-xs text-[#D6B8C0]">
            Currencies supported: <span className="text-[#FFFFFF]">INR (₹)</span> and{" "}
            <span className="text-[#FFFFFF]">GBP (£)</span>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold text-[#FFFFFF] uppercase tracking-wider mb-3">
            Catalog
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/products" className="hover:text-[#F59E0B] transition-colors">
                All Products
              </Link>
            </li>
            <li>
              <Link href="/categories" className="hover:text-[#F59E0B] transition-colors">
                Categories
              </Link>
            </li>
            <li>
              <Link href="/offers" className="hover:text-[#F59E0B] transition-colors">
                Promotions
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold text-[#FFFFFF] uppercase tracking-wider mb-3">
            Customer Area
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/account" className="hover:text-[#F59E0B] transition-colors">
                My Account
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-[#F59E0B] transition-colors">
                Order Tracking
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="hover:text-[#F59E0B] transition-colors">
                Wishlist
              </Link>
            </li>
            <li>
              <Link href="/support" className="hover:text-[#F59E0B] transition-colors">
                Support &amp; FAQ
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold text-[#FFFFFF] uppercase tracking-wider mb-3">
            Policies
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/shipping-policy" className="hover:text-[#F59E0B] transition-colors">
                Shipping Policy
              </Link>
            </li>
            <li>
              <Link href="/returns-policy" className="hover:text-[#F59E0B] transition-colors">
                Returns &amp; Refunds
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-[#F59E0B] transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-[#F59E0B] transition-colors">
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#4A1828] py-6 px-4 md:px-8 text-center text-xs text-[#D6B8C0]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© 2026 Shri Radha Creation. All rights reserved.</p>
          <p className="text-[11px] text-[#D6B8C0]">
            Curated flagship commerce engineered for India (INR ₹) &amp; the United Kingdom (GBP £).
          </p>
        </div>
      </div>
    </footer>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Package,
  Layers,
  ShoppingBag,
  PlusCircle,
  Store,
  LogOut,
  ShieldCheck,
  Radio,
  Users,
  Settings,
} from "lucide-react";
import { ShriRadhaLogo } from "@/components/brand/ShriRadhaLogo";

export function AdminPortalHeader() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (pathname === "/admin-portal/login") return;

    fetch("/api/admin-portal/session")
      .then((res) => {
        if (!res.ok) {
          router.replace("/admin-portal/login?next=" + encodeURIComponent(pathname));
        }
      })
      .catch(() => {
        // Fallback to middleware
      });
  }, [pathname, router]);

  // Do not render navigation on login screen
  if (pathname === "/admin-portal/login") {
    return null;
  }

  const navItems = [
    { href: "/admin-portal/dashboard", label: "Operations Command", icon: Activity, exact: true },
    { href: "/admin-portal/orders", label: "Orders Console", icon: ShoppingBag, exact: false },
    { href: "/admin-portal/products", label: "Product Catalog", icon: Package, exact: true },
    { href: "/admin-portal/categories", label: "Collections", icon: Layers, exact: true },
    { href: "/admin-portal/settings", label: "Storefront settings", icon: Settings, exact: true },
    { href: "/admin-portal/products/new", label: "Add Product", icon: PlusCircle, exact: true },
    { href: "/admin-portal/inventory", label: "Inventory Levels", icon: Layers, exact: false },
    { href: "/admin-portal/customers", label: "Customers & Users", icon: Users, exact: false },
  ];

  const handleSignOut = async () => {
    try {
      await fetch("/api/admin-portal/logout", { method: "POST" });
    } catch {
      // Continue navigation
    }
    // Delete cookie on client side with root path
    document.cookie = "one_store_admin_token=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    window.location.href = "/admin-portal/login";
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E8E0D5] bg-[#FAF7F2]/95 backdrop-blur-md">
      {/* Top Administrative Bar */}
      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-2.5 border-b border-[#E8E0D5]/60 text-xs">
        <div className="flex items-center gap-3">
          <Link href="/admin-portal/dashboard" className="group" title="Admin Operations Command">
            <ShriRadhaLogo
              variant="state"
              state="security"
              size="sm"
              badge="ADMIN PORTAL"
            />
          </Link>

          <div className="hidden md:flex items-center gap-2 pl-3.5 border-l border-[#E8E0D5]/70 text-[#6B5B5E]">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
            </span>
            <span className="text-[11px] font-medium text-[#6B5B5E]">
              Shri Radha Creation administration
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FFFFFF]/30 border border-[#E8E0D5]/80 text-xs text-[#6B5B5E]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#7C1D32]" />
            <span className="font-medium text-[#1F1215]/90">Shop owner</span>
          </div>

          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            title="Open customer storefront in a new tab"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF7F2] hover:bg-[#FFFFFF]/60 border border-[#E8E0D5] hover:border-[#7C1D32]/40 text-xs font-medium text-[#1F1215] transition-colors"
          >
            <Store className="h-3.5 w-3.5 text-[#7C1D32]" />
            <span className="hidden xs:inline">Storefront</span>
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            title="Securely terminate administrative session"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF7F2] hover:bg-rose-950/30 text-[#6B5B5E] hover:text-rose-300 border border-[#E8E0D5] hover:border-rose-900/40 text-xs font-medium transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Sub Navigation Bar */}
      <div className="px-4 sm:px-6 lg:px-8 py-2 bg-[#0C131C] border-b border-[#E8E0D5]/40 overflow-x-auto scrollbar-none">
        <nav className="flex items-center gap-1.5 min-w-max">
          {navItems.map((item) => {
            const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-[#7C1D32]/10 text-[#7C1D32] border border-[#7C1D32]/30 font-medium shadow-sm"
                    : "text-[#6B5B5E] hover:text-[#1F1215] hover:bg-[#FFFFFF]/50 border border-transparent hover:border-[#E8E0D5]/60 font-medium"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 shrink-0 ${isActive ? "text-[#7C1D32]" : "text-[#6B5B5E]"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

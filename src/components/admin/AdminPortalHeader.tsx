"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Boxes, LayoutDashboard, Layers, LogOut, Menu, Package, Settings, ShoppingBag, Store, Users, X } from "lucide-react";
import { ShriRadhaLogo } from "@/components/brand/ShriRadhaLogo";

const pages = [
  { href: "/admin-portal/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin-portal/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin-portal/products", label: "Products", icon: Package },
  { href: "/admin-portal/categories", label: "Collections", icon: Layers },
  { href: "/admin-portal/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin-portal/customers", label: "Customers", icon: Users },
  { href: "/admin-portal/settings", label: "Storefront settings", icon: Settings },
];

export function AdminPortalHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const menuButton = useRef<HTMLButtonElement>(null);
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const open = openPath === pathname;
  const signingIn = pathname === "/admin-portal/login";
  const current = pages.find(({ href }) => pathname === href || pathname?.startsWith(href + "/"));

  useEffect(() => {
    if (signingIn || !pathname) return;
    const controller = new AbortController();
    fetch("/api/admin-portal/session", { signal: controller.signal }).then((response) => {
      if (response.status === 401 || response.status === 403) {
        router.replace("/admin-portal/login?next=" + encodeURIComponent(pathname));
      }
    }).catch(() => {});
    return () => controller.abort();
  }, [pathname, router, signingIn]);

  async function signOut() {
    setLeaving(true);
    setSignOutError(false);
    try {
      const response = await fetch("/api/admin-portal/logout", { method: "POST" });
      if (!response.ok) throw new Error("Could not sign out");
      window.location.assign("/admin-portal/login");
    } catch {
      setSignOutError(true);
      setLeaving(false);
    }
  }

  if (signingIn) return null;

  return (
    <header className="owner-navigation" onKeyDown={(event) => {
      if (open && event.key === "Escape") {
        setOpenPath(null);
        menuButton.current?.focus();
      }
    }}>
      <div className="owner-top">
        <Link href="/admin-portal/dashboard" className="owner-brand" onClick={() => setOpenPath(null)}>
          <ShriRadhaLogo size="sm" showText={false} />
          <span><strong>Shri Radha Creation</strong><small>Shop management</small></span>
        </Link>
        <button ref={menuButton} type="button" className="owner-menu-trigger" aria-expanded={open}
          aria-controls="owner-menu" aria-label={open ? "Close admin menu" : "Open admin menu"}
          onClick={() => setOpenPath(open ? null : pathname)}>
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
      <div id="owner-menu" className="owner-menu" data-open={open}>
        <nav aria-label="Store administration" className="owner-links">
          {pages.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={current?.href === href ? "page" : undefined}
              onClick={() => setOpenPath(null)}>
              <Icon aria-hidden="true" /> {label}
            </Link>
          ))}
        </nav>
        <div className="owner-tools">
          <Link href="/" target="_blank" rel="noopener noreferrer"><Store aria-hidden="true" /> View storefront</Link>
          <button type="button" onClick={signOut} disabled={leaving}><LogOut aria-hidden="true" /> {leaving ? "Signing out…" : "Sign out"}</button>
          {signOutError && <p role="alert">Could not sign out. Try again.</p>}
        </div>
      </div>
    </header>
  );
}

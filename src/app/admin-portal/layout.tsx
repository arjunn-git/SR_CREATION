import { AdminPortalHeader } from "@/components/admin/AdminPortalHeader";
import { storeAppleIcon, storeDefaultIcon } from "@/lib/config/store-brand";
import "./owner.css";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Store administration",
  description: "Shop management for Shri Radha Creation",
  robots: { index: false, follow: false },
  icons: { icon: { url: storeDefaultIcon, type: "image/svg+xml", sizes: "any" }, apple: storeAppleIcon },
};

export default function AdminPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="owner-layout">
      <AdminPortalHeader />
      <main className="owner-content" id="owner-content">{children}</main>
    </div>
  );
}

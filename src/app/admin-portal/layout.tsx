import { AdminPortalHeader } from "@/components/admin/AdminPortalHeader";
import "./owner.css";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Store administration",
  description: "Shop management for Shri Radha Creation",
  robots: { index: false, follow: false },
  icons: { icon: "/favicons/admin-dashboard.svg" },
};

export default function AdminPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="owner-layout">
      <AdminPortalHeader />
      <main className="owner-content" id="owner-content">{children}</main>
    </div>
  );
}

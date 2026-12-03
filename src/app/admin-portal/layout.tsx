import { AdminPortalHeader } from "@/components/admin/AdminPortalHeader";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Admin Command Center | Shri Radha Creation",
  description: "Secure Operations & Financial Command Console for Shri Radha Creation",
  robots: {
    index: false,
    follow: false,
  },
  icons: {
    icon: "/favicons/admin-dashboard.svg",
  },
};

export default function AdminPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1F1215]">
      <AdminPortalHeader />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-[#E8E0D5]/60 bg-[#FAF7F2] py-3.5 px-4 sm:px-6 lg:px-8 text-xs text-[#6B5B5E]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-medium text-[#6B5B5E]">Shri Radha Creation Operations Command • Confidential</span>
          <span className="text-[11px] text-[#7C1D32] font-medium flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
            <span>Dual Market Telemetry Active (INR ₹ &amp; GBP £)</span>
          </span>
        </div>
      </footer>
    </div>
  );
}

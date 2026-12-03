import { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { EmailOtpForm } from "@/components/auth/EmailOtpForm";
import { Sparkles } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#14060A]">
      <Header />

      <main className="flex-1 flex items-center justify-center py-16 px-4 md:px-8">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2B0B16] border border-[#4A1828] text-[11px] font-medium text-[#F59E0B] mb-4">
              <Sparkles className="h-3 w-3" />
              <span>Passwordless Shri Radha Creation Identity</span>
            </div>
          </div>

          <Suspense
            fallback={
              <div className="p-8 rounded-2xl bg-[#2B0B16]/50 border border-[#4A1828] text-center text-xs text-[#D6B8C0] animate-pulse">
                Loading authentication system...
              </div>
            }
          >
            <EmailOtpForm mode="login" />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}

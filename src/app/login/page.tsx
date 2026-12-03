import { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { EmailOtpForm } from "@/components/auth/EmailOtpForm";
import { Sparkles } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <Header />

      <main className="flex-1 flex items-center justify-center py-16 px-4 md:px-8">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF] border border-[#E8E0D5] text-[11px] font-medium text-[#7C1D32] mb-4">
              <Sparkles className="h-3 w-3" />
              <span>Passwordless Shri Radha Creation Identity</span>
            </div>
          </div>

          <Suspense
            fallback={
              <div className="p-8 rounded-2xl bg-[#FFFFFF]/50 border border-[#E8E0D5] text-center text-xs text-[#6B5B5E] animate-pulse">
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

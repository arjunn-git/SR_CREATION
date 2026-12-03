"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Store,
} from "lucide-react";
import { ShriRadhaLogo } from "@/components/brand/ShriRadhaLogo";

const subscribeToHydration = () => () => {};

export default function AdminPortalLoginPage() {
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const interactive = useSyncExternalStore(subscribeToHydration, () => true, () => false);

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    errorParam === "access_denied"
      ? "Access Denied: The account currently signed in does not have administrative privileges."
      : null
  );
  const [lockedTimer, setLockedTimer] = useState<number | null>(null);

  // Countdown timer if rate limited
  useEffect(() => {
    if (lockedTimer === null || lockedTimer <= 0) return;
    const interval = setInterval(() => {
      setLockedTimer((prev) => (prev && prev > 1 ? prev - 1 : null));
    }, 1000);
    return () => clearInterval(interval);
  }, [lockedTimer]);

  useEffect(() => {
    const hidePassword = () => {
      if (document.hidden) setShowPassword(false);
    };
    document.addEventListener("visibilitychange", hidePassword);
    return () => document.removeEventListener("visibilitychange", hidePassword);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading || (lockedTimer && lockedTimer > 0)) return;

    const form = e.currentTarget;
    const fields = new FormData(form);
    setShowPassword(false);
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin-portal/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fields.get("email"), password: fields.get("password") }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 429 && data.retryAfter) {
          setLockedTimer(data.retryAfter);
          setErrorMsg(data.error);
        } else {
          setErrorMsg(data.error || "Authentication failed. Invalid administrative credentials.");
        }
        setLoading(false);
        return;
      }

      if (data.success) {
        form.reset();
        window.location.replace("/admin-portal/dashboard");
      }
    } catch {
      setErrorMsg("A network communication error occurred. Please verify your connection.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] px-4 py-12 relative overflow-hidden">
      {/* Subtle luxury ambient backlight */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[350px] bg-[#FFFFFF]/30 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Card */}
        <div className="bg-[#FFFFFF]/50 border border-[#E8E0D5] rounded-2xl p-5 sm:p-10 shadow-2xl backdrop-blur-xl space-y-6">
          {/* Header */}
          <div className="text-center space-y-3 flex flex-col items-center">
            <ShriRadhaLogo
              variant="state"
              state="security"
              size="lg"
              badge="ADMIN"
              asCard
            />
            <p className="text-xs text-[#6B5B5E] max-w-xs leading-relaxed">
              Restricted Operations Console — Authorized Credentials Only
            </p>
          </div>

          {/* Access Denied / Error Banner */}
          {errorMsg && (
            <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 text-rose-800 shrink-0 mt-0.5" />
              <div className="flex-1 leading-relaxed">
                {errorMsg}
                {lockedTimer && lockedTimer > 0 && (
                  <div className="font-bold text-rose-800 mt-1">
                    Try again in {lockedTimer} seconds.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Login Form */}
          <form method="post" action="/api/admin-portal/login" onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-[#6B5B5E] uppercase tracking-wider mb-1.5"
              >
                Administrator Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7C1D32]" />
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  className="w-full pl-10 pr-4 py-3 bg-[#FAF7F2] border border-[#E8E0D5] focus:border-[#7C1D32] focus:ring-1 focus:ring-[#7C1D32] rounded-xl text-xs text-[#1F1215] placeholder-[#6B5B5E]/60 transition-all outline-none"
                  placeholder="admin@example.com"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-[#6B5B5E] uppercase tracking-wider mb-1.5"
              >
                Administrative Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7C1D32]" aria-hidden="true" />
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  autoCapitalize="none"
                  spellCheck={false}
                  className="h-12 w-full pl-10 pr-24 bg-[#FAF7F2] border border-[#E8E0D5] focus:border-[#7C1D32] focus:ring-1 focus:ring-[#7C1D32] rounded-xl text-base text-[#1F1215] placeholder-[#6B5B5E] transition-all outline-none"
                  placeholder="••••••••••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-controls="admin-password"
                  disabled={!interactive}
                  className="absolute inset-y-0.5 right-0.5 inline-flex min-w-20 items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-[#7C1D32] enabled:hover:bg-[#F4E9E5] enabled:hover:text-[#5E1425] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#7C1D32] disabled:opacity-50 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={!interactive || loading || (lockedTimer !== null && lockedTimer > 0)}
              className="w-full py-3.5 px-4 bg-[#7C1D32] hover:bg-[#5E1425] text-[#FAF7F2] font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#7C1D32]/10 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Authenticate &amp; Enter Console</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer security note & storefront link */}
          <div className="pt-4 border-t border-[#E8E0D5]/60 flex items-center justify-between text-[11px] text-[#6B5B5E]">
            <div className="flex items-center gap-1 text-[#7C1D32]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Secure owner sign-in</span>
            </div>
            <Link
              href="/"
              className="flex items-center gap-1 text-[#6B5B5E] hover:text-[#1F1215] transition-colors"
            >
              <Store className="h-3 w-3" />
              <span>Public Storefront</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

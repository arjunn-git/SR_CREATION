"use client";

import { useState } from "react";
import { sendPhoneOtp } from "@/lib/services/auth";
import { Phone, ArrowRight, ShieldAlert, RefreshCw } from "lucide-react";

export function PhoneOtpTab() {
  const [countryCode, setCountryCode] = useState<"+91" | "+44">("+91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSendPhoneCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    const cleanNum = phoneNumber.replace(/\D/g, "");
    if (cleanNum.length < 8) {
      setStatusMessage("Please enter a valid mobile number.");
      return;
    }

    const fullE164 = `${countryCode}${cleanNum}`;
    setIsLoading(true);

    const res = await sendPhoneOtp(fullE164);
    setIsLoading(false);

    if (!res.success) {
      setStatusMessage(res.error || "Unable to dispatch mobile SMS code.");
    } else {
      setStatusMessage(`Verification code sent via SMS to ${fullE164}`);
    }
  };

  return (
    <form onSubmit={handleSendPhoneCode} className="space-y-4 pt-2">
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-[#1F1215] uppercase tracking-wider">
          Mobile Number (India &amp; UK)
        </label>
        <div className="flex gap-2">
          {/* Country Calling Code Selector */}
          <select
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value as "+91" | "+44")}
            className="h-12 px-3 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] text-xs font-mono text-[#1F1215] focus:outline-none focus:border-[#7C1D32]"
          >
            <option value="+91">🇮🇳 India (+91)</option>
            <option value="+44">🇬🇧 UK (+44)</option>
          </select>

          {/* Number Input */}
          <div className="relative flex-1">
            <input
              type="tel"
              inputMode="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="98765 43210"
              className="w-full h-12 pl-10 pr-4 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] text-sm text-[#1F1215] placeholder-[#6B5B5E] focus:outline-none focus:border-[#7C1D32]"
            />
            <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B5B5E]" />
          </div>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3 rounded-lg bg-[#FFFFFF] border border-[#E8E0D5] text-xs text-[#6B5B5E] flex items-start gap-2">
          <ShieldAlert className="h-4 w-4 text-[#7C1D32] shrink-0 mt-0.5" />
          <span>{statusMessage}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full h-12 rounded-xl bg-[#FFFFFF] text-[#7C1D32] border border-[#E8E0D5] font-semibold text-xs hover:border-[#7C1D32] hover:text-[#1F1215] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {isLoading ? (
          <RefreshCw className="h-4 w-4 animate-spin" />
        ) : (
          <>
            <span>Send SMS Code</span>
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>

      <p className="text-[11px] text-[#6B5B5E] text-center leading-relaxed">
        Standard carrier SMS charges may apply. SMS OTP requires a configured SMS provider (e.g. Twilio / MessageBird) in the Supabase dashboard.
      </p>
    </form>
  );
}

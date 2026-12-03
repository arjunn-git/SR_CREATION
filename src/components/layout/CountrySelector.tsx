"use client";

import { useState, useRef, useEffect } from "react";
import { useMarket } from "@/lib/context/MarketContext";
import { MARKETS_CONFIG, type MarketCode } from "@/lib/config/market";
import { ChevronDown, Check, Globe } from "lucide-react";

interface CountrySelectorProps {
  compact?: boolean;
  className?: string;
}

export function CountrySelector({ compact = false, className = "" }: CountrySelectorProps) {
  const { market, setMarket } = useMarket();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const currentConfig = MARKETS_CONFIG[market];

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      }
    }
  };

  const selectMarket = (code: MarketCode) => {
    setIsOpen(false);
    if (code === market) return;
    setMarket(code);
  };

  const marketOptions: MarketCode[] = ["IN"];

  // Shri Radha Creation is an India-only store (₹ INR)
  if (marketOptions.length === 1) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 rounded-lg border border-[#E8E0D5] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-semibold text-[#1F1215] ${className}`}
        title="India Store (₹ INR)"
      >
        <span>🇮🇳</span>
        {!compact && <span>India (₹ INR)</span>}
        {compact && <span>IN ₹</span>}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`relative inline-block text-left ${className}`} onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Select shipping country and currency. Currently selected: ${currentConfig.name} (${currentConfig.currencySymbol} ${currentConfig.currency})`}
        className={`flex items-center gap-2 rounded-lg border border-[#E8E0D5] bg-[#0c131c] text-xs sm:text-xs font-medium text-[#1F1215] hover:border-[#7C1D32] hover:bg-[#FFFFFF] transition-all focus:outline-none focus:ring-1 focus:ring-[#7C1D32] ${
          compact ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm sm:text-xs"
        }`}
      >
        <span className="text-sm leading-none" role="img" aria-label={currentConfig.name}>
          {currentConfig.flagEmoji}
        </span>
        <span className="font-semibold text-[#1F1215]">{currentConfig.name}</span>
        <span className="text-[#7C1D32] font-mono">
          ({currentConfig.currencySymbol} {currentConfig.currency})
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#6B5B5E] transition-transform duration-200 ${
            isOpen ? "rotate-180 text-[#7C1D32]" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Available Markets"
          className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-1.5rem)] origin-top-right rounded-xl border border-[#E8E0D5] bg-[#FAF7F2] shadow-2xl backdrop-blur-md z-50 overflow-hidden divide-y divide-[#E8E0D5]/60 animate-in fade-in zoom-in-95 duration-100"
        >
          <div className="p-3 bg-[#0c131c]/80 text-[11px] text-[#6B5B5E]">
            <div className="flex items-center gap-1.5 font-semibold text-[#1F1215] uppercase tracking-wider text-[10px]">
              <Globe className="h-3.5 w-3.5 text-[#7C1D32]" />
              <span>Select Destination Market</span>
            </div>
            <p className="mt-1 text-[10px] text-[#6B5B5E]">
              Prices, shipping rates, and catalogue inventory adapt seamlessly to your region.
            </p>
          </div>

          <div className="p-1.5 space-y-1">
            {marketOptions.map((code) => {
              const cfg = MARKETS_CONFIG[code];
              const isSelected = market === code;

              return (
                <button
                  key={code}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => selectMarket(code)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-lg text-left text-xs transition-all ${
                    isSelected
                      ? "bg-[#FFFFFF] text-[#1F1215] border border-[#7C1D32]/40"
                      : "text-[#6B5B5E] hover:bg-[#FFFFFF]/50 hover:text-[#1F1215]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl" role="img" aria-label={cfg.name}>
                      {cfg.flagEmoji}
                    </span>
                    <div>
                      <div className="font-bold text-[#1F1215] flex items-center gap-2">
                        <span>{cfg.name}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#FAF7F2] text-[#7C1D32] border border-[#E8E0D5]">
                          {cfg.currencySymbol} {cfg.currency}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#6B5B5E] mt-0.5">
                        {code === "IN"
                          ? "Blue Dart / Delhivery Express • GST Inclusive"
                          : "Royal Mail Tracked 24/48 • UK VAT Inclusive"}
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="h-5 w-5 rounded-full bg-[#7C1D32] text-[#FAF7F2] flex items-center justify-center shrink-0">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-2.5 bg-[#0c131c]/50 text-[10px] text-[#6B5B5E] flex items-center justify-between">
            <span>Free delivery:</span>
            <span className="font-semibold text-[#7C1D32]">
              {market === "IN" ? "Above ₹1,999" : "Above £50.00"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useMarket } from "@/lib/context/MarketContext";
import type { ProductVariant } from "@/lib/types/database";

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedVariant: ProductVariant | null;
  onSelectVariant: (variant: ProductVariant, index: number) => void;
  images?: string[];
}

export function VariantSelector({
  variants,
  selectedVariant,
  onSelectVariant,
  images = [],
}: VariantSelectorProps) {
  const { market } = useMarket();

  if (!variants || variants.length <= 1) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-[#FFFFFF] uppercase tracking-wider">
          Select Variant / Option:
        </span>
        {selectedVariant && (
          <span className="text-[#F59E0B] font-medium font-mono">{selectedVariant.sku}</span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {variants.map((v, idx) => {
          const isSelected = selectedVariant?.id === v.id;
          const isOutOfStock = v.inventory_count <= 0;
          const priceAdj =
            market === "IN"
              ? v.price_inr_adjustment
              : v.price_gbp_adjustment;

          const adjSign = priceAdj > 0 ? `+` : ``;
          const adjLabel =
            priceAdj !== 0
              ? ` (${adjSign}${market === "IN" ? "₹" : "£"}${Math.abs(priceAdj)})`
              : "";

          // Resolve matching variant thumbnail if provided
          const variantThumbnail = images[idx] || (images.length > 0 ? images[0] : null);

          return (
            <button
              key={v.id}
              type="button"
              disabled={isOutOfStock}
              onClick={() => onSelectVariant(v, idx)}
              className={`p-2.5 sm:p-3 rounded-xl text-left text-xs border transition-all flex items-center justify-between gap-3 group ${
                isSelected
                  ? "bg-[#2B0B16] border-[#F59E0B] text-[#FFFFFF] shadow-md shadow-[#F59E0B]/15 ring-1 ring-[#F59E0B]/40"
                  : isOutOfStock
                  ? "bg-[#14060A]/60 border-[#4A1828]/40 text-[#D6B8C0]/50 cursor-not-allowed opacity-60"
                  : "bg-[#2B0B16]/40 border-[#4A1828] text-[#D6B8C0] hover:border-[#F59E0B]/60 hover:text-[#FFFFFF]"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {variantThumbnail && (
                  <div
                    className={`h-11 w-11 rounded-lg overflow-hidden border shrink-0 bg-[#14060A] transition-transform ${
                      isSelected
                        ? "border-[#F59E0B] ring-1 ring-[#F59E0B]/50 scale-105"
                        : "border-[#4A1828] group-hover:border-[#D6B8C0]"
                    }`}
                  >
                    <img
                      src={variantThumbnail}
                      alt={v.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="font-bold text-[#FFFFFF] truncate">{v.name}</div>
                  <div className="text-[10px] text-[#D6B8C0] mt-0.5">
                    {isOutOfStock ? (
                      <span className="text-red-400">Out of Stock</span>
                    ) : v.inventory_count <= v.low_stock_threshold ? (
                      <span className="text-amber-400">Low Stock: {v.inventory_count} left</span>
                    ) : (
                      <span className="text-[#F59E0B]">{v.inventory_count} available</span>
                    )}
                  </div>
                </div>
              </div>
              {adjLabel && (
                <span className="font-mono text-[11px] text-[#F59E0B] shrink-0 font-semibold">
                  {adjLabel}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

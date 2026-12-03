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
        <span className="font-semibold text-[#1F1215] uppercase tracking-wider">
          Select Variant / Option:
        </span>
        {selectedVariant && (
          <span className="text-[#7C1D32] font-medium font-mono">{selectedVariant.sku}</span>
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
                  ? "bg-[#FFFFFF] border-[#7C1D32] text-[#1F1215] shadow-md shadow-[#7C1D32]/15 ring-1 ring-[#7C1D32]/40"
                  : isOutOfStock
                  ? "bg-[#FAF7F2]/60 border-[#E8E0D5]/40 text-[#6B5B5E]/50 cursor-not-allowed opacity-60"
                  : "bg-[#FFFFFF]/40 border-[#E8E0D5] text-[#6B5B5E] hover:border-[#7C1D32]/60 hover:text-[#1F1215]"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {variantThumbnail && (
                  <div
                    className={`h-11 w-11 rounded-lg overflow-hidden border shrink-0 bg-[#FAF7F2] transition-transform ${
                      isSelected
                        ? "border-[#7C1D32] ring-1 ring-[#7C1D32]/50 scale-105"
                        : "border-[#E8E0D5] group-hover:border-[#6B5B5E]"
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
                  <div className="font-bold text-[#1F1215] truncate">{v.name}</div>
                  <div className="text-[10px] text-[#6B5B5E] mt-0.5">
                    {isOutOfStock ? (
                      <span className="text-red-400">Out of Stock</span>
                    ) : v.inventory_count <= v.low_stock_threshold ? (
                      <span className="text-amber-400">Low Stock: {v.inventory_count} left</span>
                    ) : (
                      <span className="text-[#7C1D32]">{v.inventory_count} available</span>
                    )}
                  </div>
                </div>
              </div>
              {adjLabel && (
                <span className="font-mono text-[11px] text-[#7C1D32] shrink-0 font-semibold">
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

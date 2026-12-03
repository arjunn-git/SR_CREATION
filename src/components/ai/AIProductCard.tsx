"use client";

import { ProductImage } from "@/components/storefront/ProductImage";

import Link from "next/link";
import type { AIProductRecommendation } from "@/lib/types/ai";

interface AIProductCardProps {
  product: AIProductRecommendation;
  onNavigate?: () => void;
}

export function AIProductCard({ product, onNavigate }: AIProductCardProps) {
  return (
    <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FAF7F2]/80 border border-[#E8E0D5] hover:border-[#7C1D32]/50 transition-all text-xs group">
      {/* Product Image Thumbnail */}
      <Link
        href={`/products/${product.slug}`}
        onClick={onNavigate}
        className="relative h-14 w-14 rounded-lg overflow-hidden bg-[#FFFFFF] border border-[#E8E0D5] shrink-0 flex items-center justify-center"
      >
        <ProductImage src={product.imageUrl} alt="" className="h-full w-full object-cover" />
      </Link>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="text-xs sm:text-[10px] text-[#7C1D32] font-mono truncate">
          {product.categoryName}
        </div>
        <Link
          href={`/products/${product.slug}`}
          onClick={onNavigate}
          className="font-bold text-[#1F1215] hover:text-[#7C1D32] transition-colors truncate block text-sm sm:text-xs"
          title={product.name}
        >
          {product.name}
        </Link>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="font-semibold text-sm sm:text-xs text-[#1F1215]">{product.formattedPrice}</span>
          {product.compareAtFormattedPrice && (
            <span className="text-xs sm:text-[10px] text-[#6B5B5E] line-through">
              {product.compareAtFormattedPrice}
            </span>
          )}
          <span
            className={`text-xs sm:text-[10px] px-2 py-0.5 rounded font-medium ${
              product.inStock
                ? "bg-emerald-950/60 text-emerald-400 border border-emerald-800/60"
                : "bg-red-950/60 text-red-400 border border-red-800/60"
            }`}
          >
            {product.inStock ? "In Stock" : "Unavailable"}
          </span>
        </div>
      </div>

      <Link
        href={`/products/${product.slug}`}
        onClick={onNavigate}
        className="shrink-0 rounded-md border border-[#e2d4c6] px-2 py-2 font-semibold text-[#711e34] hover:bg-[#f3e9dd]"
      >
        View
      </Link>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ShoppingBag, ArrowUpRight } from "lucide-react";
import { useCart } from "@/lib/context/CartContext";
import type { AIProductRecommendation } from "@/lib/types/ai";
import type { Product } from "@/lib/types/database";

interface AIProductCardProps {
  product: AIProductRecommendation;
  onNavigate?: () => void;
}

export function AIProductCard({ product, onNavigate }: AIProductCardProps) {
  const { addItem, setIsOpen } = useCart();
  const [added, setAdded] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const productPayload: Product = {
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: "",
      category_id: "",
      images: product.imageUrl ? [product.imageUrl] : [],
      price_inr: product.priceInr,
      price_gbp: product.priceGbp,
      sku: product.sku,
      status: "active",
      is_featured: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    addItem(productPayload, null, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  return (
    <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FAF7F2]/80 border border-[#E8E0D5] hover:border-[#7C1D32]/50 transition-all text-xs group">
      {/* Product Image Thumbnail */}
      <Link
        href={`/products/${product.slug}`}
        onClick={onNavigate}
        className="relative h-14 w-14 rounded-lg overflow-hidden bg-[#FFFFFF] border border-[#E8E0D5] shrink-0 flex items-center justify-center"
      >
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform"
          />
        ) : (
          <span className="font-mono text-sm font-bold text-[#7C1D32]">1</span>
        )}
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

      {/* Action Buttons */}
      <div className="flex flex-col gap-1 shrink-0">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!product.inStock || added}
          className={`flex items-center justify-center h-7 px-2.5 rounded-lg text-[10px] font-bold transition-all ${
            added
              ? "bg-emerald-500 text-[#FAF7F2]"
              : "bg-[#7C1D32] text-[#FAF7F2] hover:bg-[#FFFFFF] disabled:opacity-40 disabled:cursor-not-allowed"
          }`}
          title="Add to Shopping Cart"
        >
          {added ? (
            <span className="flex items-center gap-1">
              <Check className="h-3 w-3 stroke-[2.5]" /> Added
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <ShoppingBag className="h-3 w-3" /> Add
            </span>
          )}
        </button>

        <Link
          href={`/products/${product.slug}`}
          onClick={onNavigate}
          className="flex items-center justify-center h-6 px-2 rounded-lg bg-[#FFFFFF] hover:bg-[#FFFFFF]/80 text-[#6B5B5E] hover:text-[#1F1215] text-[10px] font-medium border border-[#E8E0D5] transition-all"
          title="View full specs"
        >
          <span>View</span>
          <ArrowUpRight className="h-3 w-3 ml-0.5" />
        </Link>
      </div>
    </div>
  );
}

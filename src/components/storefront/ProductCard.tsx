"use client";

import Link from "next/link";
import { ArrowUpRight, Heart } from "lucide-react";
import { ProductImage } from "./ProductImage";
import { PriceDisplay } from "./PriceDisplay";
import { useWishlist } from "@/lib/context/WishlistContext";
import type { Product, ProductVariant, Category } from "@/lib/types/database";

interface ProductCardProps {
  imageSizes?: string;
  product: Product & {
    variants?: ProductVariant[];
    category?: Category;
  };
}

export function ProductCard({ product, imageSizes }: ProductCardProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const saved = isInWishlist(product.id);
  const options = product.variants?.length ?? 0;
  const stock = product.variants?.reduce((sum, variant) => sum + variant.inventory_count, 0) ?? 10;
  const stockStatus = stock <= 0 ? "out" : stock <= 5 ? "low" : "in";
  const stockText = stockStatus === "out" ? "Out of stock" : stockStatus === "low" ? `Only ${stock} left` : "In stock";

  return (
    <article className="catalog-card">
      <div className="catalog-card-photo">
        <ProductImage src={product.images?.[0]} alt="" className="catalog-card-image" sizes={imageSizes} />
        <span className="catalog-card-stock" data-stock={stockStatus}>{stockText}</span>
        <button
          type="button"
          className="catalog-card-wishlist"
          aria-label={`${saved ? "Remove from" : "Save to"} wishlist: ${product.name}`}
          aria-pressed={saved}
          onClick={() => toggleWishlist({ id: product.id, name: product.name })}
        >
          <Heart aria-hidden="true" />
        </button>
      </div>
      <div className="catalog-card-copy">
        <div className="catalog-card-tags">
          {product.category && <span>{product.category.name}</span>}
          {product.is_test_data && <span className="catalog-card-test">Test product</span>}
        </div>
        <h3><Link href={`/products/${product.slug}`} className="catalog-card-link">{product.name}</Link></h3>
        <p>{product.description}</p>
        {options > 1 && <p className="catalog-card-options">{options} options</p>}
        <div className="catalog-card-prices">
          <PriceDisplay priceInr={product.price_inr} priceGbp={product.price_gbp}
            compareAtPriceInr={product.compare_at_price_inr} compareAtPriceGbp={product.compare_at_price_gbp} size="md" />
          <ArrowUpRight className="catalog-card-arrow" aria-hidden="true" />
        </div>
      </div>
    </article>
  );
}

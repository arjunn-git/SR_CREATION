"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useMarket } from "./MarketContext";
import { FALLBACK_PRODUCTS } from "@/lib/services/products";
import { catalogImageSource } from "@/lib/config/catalog-images";
import { getDiscountAmount, getPromotion } from "@/lib/config/promotions";
import { getOrCreateAnonymousSessionId, getClientActor } from "@/lib/services/session";
import type { Product, ProductVariant } from "@/lib/types/database";

export interface CartLineItem {
  id: string; // unique item id (productId + variantId)
  productId: string;
  variantId?: string | null;
  productName: string;
  variantName?: string | null;
  sku: string;
  priceInr: number;
  priceGbp: number;
  quantity: number;
  maxInventory: number;
  imageUrl?: string | null;
}

export function getCartItemImage(item: CartLineItem): string | null {
  const savedImage = catalogImageSource(item.imageUrl);
  if (savedImage) return savedImage;
  const match = FALLBACK_PRODUCTS.find(
    (p) => p.id === item.productId || p.name.toLowerCase() === item.productName.toLowerCase()
  );
  return catalogImageSource(match?.images?.[0]);
}

interface AddToCartOptions {
  openDrawer?: boolean;
  imageUrl?: string | null;
}

interface CartContextValue {
  items: CartLineItem[];
  itemCount: number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (product: Product, variant?: ProductVariant | null, quantity?: number, options?: AddToCartOptions) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  appliedPromo: ReturnType<typeof getPromotion>;
  applyPromo: (code: string) => boolean;
  discountAmount: number;
  formattedDiscount: string;
  subtotal: number;
  shippingFee: number;
  total: number;
  formattedSubtotal: string;
  formattedShippingFee: string;
  formattedTotal: string;
}

const promotionStorageKey = "one_store_cart_promotion";

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { market } = useMarket();
  const [items, setItems] = useState<CartLineItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [promotionCode, setPromotionCode] = useState<string | null>(null);

  useEffect(() => {
    try {
      setPromotionCode(getPromotion(sessionStorage.getItem(promotionStorageKey))?.code ?? null);
    } catch {
      // Cart and promotions still work when browser storage is unavailable.
    }
  }, []);

  const applyPromo = (code: string) => {
    const promotion = getPromotion(code);
    if (!promotion) return false;

    setPromotionCode(promotion.code);
    try {
      sessionStorage.setItem(promotionStorageKey, promotion.code);
    } catch {
      // Keep the promotion in memory for this visit.
    }
    return true;
  };

  // Load cart from localStorage on mount and hydrate images for legacy items
  useEffect(() => {
    const syncFromStorage = () => {
      try {
        const saved = localStorage.getItem("one_store_cart");
        if (saved) {
          const parsed: CartLineItem[] = JSON.parse(saved);
          setItems(parsed.map((item) => ({ ...item, imageUrl: getCartItemImage(item) })));
        } else {
          setItems([]);
        }
      } catch {
        setItems([]);
      }
    };

    syncFromStorage();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "one_store_cart") {
        syncFromStorage();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("one_store_cart_updated", syncFromStorage);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("one_store_cart_updated", syncFromStorage);
    };
  }, []);

  // Save cart to localStorage
  const saveCart = (newItems: CartLineItem[]) => {
    setItems(newItems);
    if (newItems.length === 0) {
      setPromotionCode(null);
      try {
        sessionStorage.removeItem(promotionStorageKey);
      } catch {
        // Browser storage is optional.
      }
    }
    try {
      if (newItems.length === 0) {
        localStorage.removeItem("one_store_cart");
      } else {
        localStorage.setItem("one_store_cart", JSON.stringify(newItems));
      }
      window.dispatchEvent(new Event("one_store_cart_updated"));
    } catch {
      // Ignore storage errors
    }
  };

  const addItem = (
    product: Product,
    variant?: ProductVariant | null,
    quantity = 1,
    { openDrawer = true, imageUrl }: AddToCartOptions = {},
  ) => {
    const variantId = variant?.id || null;
    const itemId = `${product.id}-${variantId || "default"}`;
    const adjInr = variant?.price_inr_adjustment || 0;
    const adjGbp = variant?.price_gbp_adjustment || 0;
    const maxInv = variant?.inventory_count ?? 10;
    const primaryImage = catalogImageSource(imageUrl ?? product.images?.[0]);

    const existingIndex = items.findIndex((i) => i.id === itemId);

    if (existingIndex > -1) {
      const updated = [...items];
      const newQty = Math.min(maxInv, updated[existingIndex].quantity + quantity);
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: newQty,
        imageUrl: primaryImage ?? updated[existingIndex].imageUrl,
      };
      saveCart(updated);
    } else {
      const newItem: CartLineItem = {
        id: itemId,
        productId: product.id,
        variantId,
        productName: product.name,
        variantName: variant?.name || null,
        sku: variant?.sku || product.sku,
        priceInr: product.price_inr + adjInr,
        priceGbp: product.price_gbp + adjGbp,
        quantity: Math.min(maxInv, quantity),
        maxInventory: maxInv,
        imageUrl: primaryImage,
      };
      saveCart([...items, newItem]);
    }

    // Report storefront activity to real-time admin telemetry
    try {
      const sessionId = getOrCreateAnonymousSessionId();
      const realActor = getClientActor(market);
      fetch("/api/activity", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-session-id": sessionId,
        },
        body: JSON.stringify({
          type: "CART_ADD",
          action: `Added to cart: ${product.name}`,
          actor: realActor,
          market,
          currency: market === "GB" ? "GBP" : "INR",
          resourceType: "cart",
          resourceId: product.id,
          anonymousSessionId: sessionId,
          details: {
            productName: product.name,
            variantName: variant?.name || null,
            quantity,
            price: market === "GB" ? product.price_gbp + adjGbp : product.price_inr + adjInr,
          },
        }),
      }).catch(() => {});
    } catch {
      // Ignored
    }

    setIsOpen(openDrawer);
  };

  const removeItem = (itemId: string) => {
    const targetItem = items.find((i) => i.id === itemId);
    saveCart(items.filter((i) => i.id !== itemId));

    if (targetItem) {
      try {
        const sessionId = getOrCreateAnonymousSessionId();
        const realActor = getClientActor(market);
        fetch("/api/activity", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-session-id": sessionId,
          },
          body: JSON.stringify({
            type: "CART_REMOVE",
            action: `Removed from cart: ${targetItem.productName}`,
            actor: realActor,
            market,
            currency: market === "GB" ? "GBP" : "INR",
            resourceType: "cart",
            resourceId: targetItem.productId,
            anonymousSessionId: sessionId,
            details: { productName: targetItem.productName },
          }),
        }).catch(() => {});
      } catch {
        // Ignored
      }
    }
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId);
      return;
    }
    const targetItem = items.find((i) => i.id === itemId);
    const updated = items.map((i) => {
      if (i.id === itemId) {
        return { ...i, quantity: Math.min(i.maxInventory, quantity) };
      }
      return i;
    });
    saveCart(updated);

    if (targetItem) {
      try {
        const sessionId = getOrCreateAnonymousSessionId();
        const realActor = getClientActor(market);
        fetch("/api/activity", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-session-id": sessionId,
          },
          body: JSON.stringify({
            type: "CART_UPDATED",
            action: `Updated cart quantity: ${targetItem.productName} (${quantity})`,
            actor: realActor,
            market,
            currency: market === "GB" ? "GBP" : "INR",
            resourceType: "cart",
            resourceId: targetItem.productId,
            anonymousSessionId: sessionId,
            details: {
              productName: targetItem.productName,
              newQuantity: quantity,
            },
          }),
        }).catch(() => {});
      } catch {
        // Ignored
      }
    }
  };

  const clearCart = () => {
    const countBeforeClear = items.length;
    saveCart([]);

    if (countBeforeClear > 0) {
      try {
        const sessionId = getOrCreateAnonymousSessionId();
        const realActor = getClientActor(market);
        fetch("/api/activity", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-session-id": sessionId,
          },
          body: JSON.stringify({
            type: "CART_CLEARED",
            action: "Cart emptied",
            actor: realActor,
            market,
            currency: market === "GB" ? "GBP" : "INR",
            resourceType: "cart",
            anonymousSessionId: sessionId,
            details: { previousItemsCount: countBeforeClear },
          }),
        }).catch(() => {});
      } catch {
        // Ignored
      }
    }
  };

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  // Financial calculations in active market currency
  const subtotal = items.reduce((sum, item) => {
    const unitPrice = market === "IN" ? item.priceInr : item.priceGbp;
    return sum + unitPrice * item.quantity;
  }, 0);

  // Free shipping thresholds: India orders > ₹5,000 free; UK orders > £50 free
  const freeShippingThreshold = market === "IN" ? 5000 : 50;
  const standardShipping = market === "IN" ? 250 : 5;
  const shippingFee = subtotal >= freeShippingThreshold || items.length === 0 ? 0 : standardShipping;
  const appliedPromo = items.length > 0 ? getPromotion(promotionCode) : null;
  const discountAmount = getDiscountAmount(subtotal, appliedPromo?.code);
  const total = Math.max(0, subtotal - discountAmount + shippingFee);

  const formatCurrency = (amount: number) => {
    if (market === "IN") {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(amount);
    }
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        isOpen,
        setIsOpen,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        appliedPromo,
        applyPromo,
        discountAmount,
        formattedDiscount: formatCurrency(discountAmount),
        subtotal,
        shippingFee,
        total,
        formattedSubtotal: formatCurrency(subtotal),
        formattedShippingFee: shippingFee === 0 ? "Free" : formatCurrency(shippingFee),
        formattedTotal: formatCurrency(total),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}

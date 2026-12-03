"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/context/CartContext";
import { checkoutCartKey, claimCheckoutCart } from "@/lib/checkout/snapshot";

export function ConfirmedCheckoutCart({ orderNumber }: { orderNumber: string }) {
  const { items, clearCart } = useCart();
  useEffect(() => {
    if (items.length > 0 && claimCheckoutCart(orderNumber, checkoutCartKey(items))) clearCart();
  }, [orderNumber, items, clearCart]);
  return null;
}

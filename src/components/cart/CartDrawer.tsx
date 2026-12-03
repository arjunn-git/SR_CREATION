"use client";

import { useEffect, useId, useRef } from "react";
import Link from "next/link";
import { X, Trash2, Plus, Minus, ShoppingBag } from "lucide-react";
import { useCart, getCartItemImage } from "@/lib/context/CartContext";
import { useMarket } from "@/lib/context/MarketContext";
import { ProductImage } from "@/components/storefront/ProductImage";

export function CartDrawer() {
  const {
    items, itemCount, isOpen, setIsOpen, removeItem, updateQuantity, clearCart,
    formattedSubtotal, formattedDiscount, discountAmount, formattedShippingFee, formattedTotal,
  } = useCart();
  const { market } = useMarket();
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const currency = market === "IN" ? "INR" : "GBP";
  const priceFormatter = new Intl.NumberFormat(market === "IN" ? "en-IN" : "en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: market === "IN" ? 0 : 2,
  });

  useEffect(() => {
    if (!dialog.current) return;

    if (isOpen && !dialog.current.open) {
      dialog.current.showModal();
      closeButton.current?.focus();
    } else if (!isOpen && dialog.current.open) {
      dialog.current.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className="atelier-cart-drawer fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md overflow-hidden bg-[#faf7f1] text-[#2d1920] shadow-2xl backdrop:bg-[#2d1920]/55"
      onCancel={(event) => {
        event.preventDefault();
        setIsOpen(false);
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) setIsOpen(false);
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#e2d4c6] bg-[#f3e9dd] p-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 shrink-0 text-[#711e34]" aria-hidden="true" />
            <div>
              <h2 id={titleId} className="font-bold">Shopping Cart</h2>
              <p className="text-sm text-[#66545a]" aria-live="polite">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center">
            {items.length > 0 && (
              <button type="button" onClick={clearCart} className="min-h-11 px-2 text-sm text-[#711e34] hover:underline">
                Clear all
              </button>
            )}
            <button
              ref={closeButton}
              type="button"
              onClick={() => setIsOpen(false)}
              className="grid size-11 place-items-center rounded-lg text-[#711e34] hover:bg-white"
              aria-label="Close cart"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 sm:px-6">
          {items.length === 0 ? (
            <div className="space-y-4 py-14 text-center">
              <ShoppingBag className="mx-auto h-8 w-8 text-[#711e34]" aria-hidden="true" />
              <p className="font-semibold">Your cart is empty</p>
              <button type="button" onClick={() => setIsOpen(false)} className="atelier-text-link">
                Continue shopping
              </button>
            </div>
          ) : items.map((item) => {
            const price = market === "IN" ? item.priceInr : item.priceGbp;

            return (
              <div key={item.id} className="flex gap-3 rounded-xl border border-[#e2d4c6] bg-white p-3">
                <ProductImage
                  src={getCartItemImage(item)}
                  alt=""
                  className="size-14 shrink-0 rounded-md object-cover sm:size-16"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-1">
                    <div className="min-w-0">
                      <h3 className="break-words text-sm font-semibold">{item.productName}</h3>
                      {item.variantName && <p className="mt-0.5 break-words text-sm text-[#66545a]">{item.variantName}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="grid size-9 shrink-0 place-items-center rounded text-[#711e34] hover:bg-[#f3e9dd]"
                      aria-label={`Remove ${item.productName}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#e2d4c6] pt-2">
                    <span className="text-sm font-semibold">{priceFormatter.format(price)}</span>
                    <div className="flex items-center rounded-lg border border-[#e2d4c6] bg-[#faf7f1]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="grid size-9 place-items-center text-[#711e34]"
                        aria-label={`Decrease quantity of ${item.productName}`}
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="min-w-6 text-center text-sm tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.maxInventory}
                        className="grid size-9 place-items-center text-[#711e34] disabled:opacity-40"
                        aria-label={`Increase quantity of ${item.productName}`}
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {items.length > 0 && (
          <div className="shrink-0 space-y-3 border-t border-[#e2d4c6] bg-[#f3e9dd] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-[#66545a]">Subtotal</dt>
                <dd className="font-semibold">{formattedSubtotal}</dd>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between gap-3 text-emerald-800">
                  <dt>Discount</dt>
                  <dd className="font-semibold">−{formattedDiscount}</dd>
                </div>
              )}
              <div className="flex justify-between gap-3">
                <dt className="text-[#66545a]">Shipping</dt>
                <dd className="font-semibold">{formattedShippingFee}</dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-[#d9c4b5] pt-2 font-bold">
                <dt>Estimated total</dt>
                <dd className="text-[#711e34]">{formattedTotal}</dd>
              </div>
            </dl>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/cart"
                onClick={() => setIsOpen(false)}
                className="flex min-h-11 items-center justify-center border border-[#d9c4b5] bg-white px-2 text-center text-sm font-semibold text-[#711e34] hover:border-[#711e34]"
              >
                View full cart
              </Link>
              <Link href="/checkout" onClick={() => setIsOpen(false)} className="atelier-button">
                Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}

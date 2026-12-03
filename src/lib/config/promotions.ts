const launchPromotion = { code: "LAUNCH10", discountPercent: 10 };

export function getPromotion(code?: string | null) {
  return code?.trim().toUpperCase() === launchPromotion.code ? launchPromotion : null;
}

export function getDiscountAmount(subtotal: number, code?: string | null) {
  const percent = getPromotion(code)?.discountPercent ?? 0;
  return Math.round((subtotal * percent) / 100);
}

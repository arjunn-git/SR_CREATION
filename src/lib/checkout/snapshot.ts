const key = "src_pending_checkout_cart";

export function checkoutCartKey(items: Array<{ id: string; quantity: number }>) {
  return JSON.stringify(items.map(({ id, quantity }) => [id, quantity]).sort(([a], [b]) => String(a).localeCompare(String(b))));
}

export function rememberCheckout(orderNumber: string, cart: string) {
  try { sessionStorage.setItem(key, JSON.stringify({ orderNumber, cart })); } catch { /* Checkout can proceed without storage. */ }
}

export function claimCheckoutCart(orderNumber: string, cart: string) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || "{}");
    if (saved.orderNumber !== orderNumber || saved.cart !== cart) return false;
    sessionStorage.removeItem(key);
    return true;
  } catch { return false; }
}

const key = "src_pending_checkout_cart";
const codKey = "src_pending_cod_request";

export async function rememberCodRequest(checkoutKey: string) {
  const id = crypto.randomUUID();
  try {
    const fingerprint = JSON.stringify(Array.from(new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(checkoutKey)),
    )));
    const saved = JSON.parse(sessionStorage.getItem(codKey) || "{}");
    if (saved.fingerprint === fingerprint && typeof saved.id === "string") return saved.id;
    sessionStorage.setItem(codKey, JSON.stringify({ fingerprint, id }));
  } catch { /* The current checkout can still reuse its request ID in memory. */ }
  return id;
}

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
    sessionStorage.removeItem(codKey);
    return true;
  } catch { return false; }
}

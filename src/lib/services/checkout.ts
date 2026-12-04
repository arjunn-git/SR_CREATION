import { randomBytes } from "node:crypto";
import { MARKETS_CONFIG } from "@/lib/config/market";
import { storeUrl } from "@/lib/config/store-brand";
import { getPaymentAvailability } from "./payment-availability";
import { getDiscountAmount } from "@/lib/config/promotions";
import { createAdminClient, hasStoreDatabase } from "@/lib/supabase/admin";
import type { Product, ProductVariant } from "@/lib/types/database";

export interface CheckoutPayload {
  items: {
    productId: string;
    variantId?: string | null;
    quantity: number;
  }[];
  market: "IN" | "GB";
  currency: "INR" | "GBP";
  customerEmail: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  stateOrProvince: string;
  postalCode: string;
  countryCode: "IN" | "GB";
  paymentProvider: "razorpay" | "stripe" | "cod";
  requestId?: string;
  promoCode?: string;
  expectedTotal?: number;
}

export interface OrderResult {
  success: boolean;
  orderNumber?: string;
  orderId?: string;
  accessToken?: string;
  totalAmount?: number;
  currency?: "INR" | "GBP";
  paymentProvider?: CheckoutPayload["paymentProvider"];
  reused?: boolean;
  items?: { product_name: string; variant_name: string; quantity: number; total_price: number }[];
  razorpayOrderId?: string;
  razorpayKeyId?: string;
  stripeCheckoutUrl?: string;
  isTestMode?: boolean;
  requiresCredentials?: boolean;
  message?: string;
  error?: string;
}

export async function processCheckout(
  payload: CheckoutPayload,
  customer: { id: string; email: string },
): Promise<OrderResult> {
  if (!hasStoreDatabase()) return { success: false, error: "Online orders are temporarily unavailable. Contact the store for help." };

  const market = payload.market === "GB" ? "GB" : "IN";
  const currency = market === "IN" ? "INR" : "GBP";
  const payment = getPaymentAvailability(market);
  const isCod = payload.paymentProvider === "cod";
  const provider = isCod ? "cod" : payment.provider;
  const razorpayKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const razorpaySecret = process.env.RAZORPAY_KEY_SECRET;
  const stripeSecret = process.env.STRIPE_SECRET_KEY;
  if (isCod ? !payment.cashOnDelivery || !payload.requestId : !payment.available) {
    return { success: false, error: "Online payments are temporarily unavailable. Contact the store to place an order." };
  }

  if (!Array.isArray(payload.items) || payload.items.length === 0 || payload.items.length > 50
    || payload.items.some((item) => !item || typeof item.productId !== "string"
      || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 1000)) {
    return { success: false, error: "Review the items and quantities in your cart." };
  }

  const db = createAdminClient();
  if (isCod) {
    const { data: existing, error } = await db.from("orders").select("id,order_number,total_amount")
      .eq("customer_id", customer.id).eq("cod_request_id", payload.requestId!).maybeSingle();
    if (error) return { success: false, error: "Cash on delivery is temporarily unavailable." };
    if (existing) return {
      success: true, orderId: existing.id, orderNumber: existing.order_number, totalAmount: Number(existing.total_amount),
      currency, paymentProvider: "cod", reused: true,
    };
  }
  const productIds = [...new Set(payload.items.map((item) => item.productId))];
  if (productIds.some((id) => !/^[a-f0-9-]{36}$/i.test(id))) {
    return { success: false, error: "Some products in your cart are no longer available for online checkout." };
  }
  const { data, error } = await db.from("products").select("*, variants:product_variants(*)").in("id", productIds)
    .eq("status", "active").eq(market === "IN" ? "available_in_in" : "available_in_gb", true);
  if (error) return { success: false, error: "Could not verify the live catalog. Try again shortly." };
  const products = data as (Product & { variants: ProductVariant[] })[];
  const items = [];
  for (const line of payload.items) {
    const product = products.find(({ id }) => id === line.productId);
    const variant = product?.variants.find(({ id }) => id === line.variantId)
      ?? (!line.variantId && product?.variants.length === 1 ? product.variants[0] : undefined);
    if (!product || !variant || variant.inventory_count < line.quantity) {
      return { success: false, error: "An item or option in your cart is unavailable. Review your cart and try again." };
    }
    const unitPrice = Number(market === "IN" ? product.price_inr : product.price_gbp)
      + Number((market === "IN" ? variant.price_inr_adjustment : variant.price_gbp_adjustment) || 0);
    if (!Number.isFinite(unitPrice) || unitPrice < 0) return { success: false, error: "A product price is unavailable." };
    items.push({
      product_id: product.id, variant_id: variant.id, product_name: product.name, variant_name: variant.name,
      sku: variant.sku, unit_price: unitPrice, quantity: line.quantity, total_price: Math.round(unitPrice * line.quantity * 100) / 100,
    });
  }

  const subtotal = Math.round(items.reduce((sum, item) => sum + item.total_price, 0) * 100) / 100;
  const { freeShippingThreshold, standardFee } = MARKETS_CONFIG[market].shipping;
  const shipping = subtotal >= freeShippingThreshold ? 0 : standardFee;
  const discount = getDiscountAmount(subtotal, payload.promoCode);
  const total = Math.round((subtotal - discount + shipping) * 100) / 100;
  if (total <= 0) return { success: false, error: "This cart could not be priced for online payment." };
  if (payload.expectedTotal !== undefined && Math.round(payload.expectedTotal * 100) !== Math.round(total * 100)) {
    return { success: false, error: "Your cart total has changed. Review the current prices before starting payment." };
  }
  const orderNumber = `OS-${new Date().getUTCFullYear()}-${market}-${randomBytes(6).toString("hex").toUpperCase()}`;
  const accessToken = randomBytes(24).toString("hex");
  const order = {
    order_number: orderNumber, customer_id: customer.id, currency, subtotal,
    discount_amount: discount, shipping_fee: shipping, total_amount: total, payment_provider: provider,
    shipping_address: {
      recipientName: payload.recipientName, phone: payload.phone, line1: payload.line1, line2: payload.line2 || "",
      city: payload.city, stateOrProvince: payload.stateOrProvince, postalCode: payload.postalCode, countryCode: market,
    },
    notes: JSON.stringify({ access_token: accessToken }),
  };

  if (isCod) {
    const { data, error } = await db.rpc("create_store_cod_order", { p_order: order, p_items: items, p_request: payload.requestId });
    if (error || !data?.id) return {
      success: false, error: error?.code === "P0001" ? error.message : "Could not save your cash-on-delivery order.",
    };
    return {
      success: true, orderId: data.id, orderNumber: data.order_number, totalAmount: Number(data.total_amount),
      paymentProvider: "cod", currency, reused: !data.created, items,
    };
  }
  const { data: id, error: saveError } = await db.rpc("create_store_order", { p_order: order, p_items: items });
  if (saveError) {
    return { success: false, error: saveError.code === "P0001" ? saveError.message : "Unable to save your order. No payment was started." };
  }

  try {
    let gatewayId: string;
    let stripeCheckoutUrl: string | undefined;

    if (provider === "razorpay") {
      const authorization = Buffer.from(`${razorpayKeyId}:${razorpaySecret}`).toString("base64");
      const response = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST", signal: AbortSignal.timeout(12000),
        headers: { "Content-Type": "application/json", Authorization: `Basic ${authorization}` },
        body: JSON.stringify({ amount: Math.round(total * 100), currency, receipt: orderNumber, notes: { order_number: orderNumber } }),
      });
      if (!response.ok) throw new Error("Razorpay did not create an order.");
      gatewayId = (await response.json()).id;
    } else {
      const site = storeUrl;
      const form = new URLSearchParams({
        mode: "payment", "payment_method_types[]": "card", customer_email: customer.email, client_reference_id: orderNumber,
        success_url: `${site}/checkout/success?orderNumber=${orderNumber}&token=${accessToken}`, cancel_url: `${site}/cart`,
        "line_items[0][price_data][currency]": "gbp", "line_items[0][price_data][product_data][name]": `Shri Radha Creation order ${orderNumber}`,
        "line_items[0][price_data][unit_amount]": String(Math.round(total * 100)), "line_items[0][quantity]": "1",
      });
      const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST", signal: AbortSignal.timeout(12000),
        headers: { "Content-Type": "application/x-www-form-urlencoded", Authorization: `Bearer ${stripeSecret}` }, body: form,
      });
      if (!response.ok) throw new Error("Stripe did not create a session.");
      const stripe = await response.json();
      gatewayId = stripe.id;
      stripeCheckoutUrl = stripe.url;
      if (!stripeCheckoutUrl) throw new Error("Stripe did not return a checkout URL.");
    }
    if (!gatewayId) throw new Error("Missing payment provider reference.");
    const { error: saveGatewayError } = await db.from("orders")
      .update({ notes: JSON.stringify({ access_token: accessToken, gateway_id: gatewayId }) }).eq("id", id);
    if (saveGatewayError) throw saveGatewayError;

    return {
      success: true, orderId: id, orderNumber, accessToken, totalAmount: total, currency, paymentProvider: provider, items,
      razorpayOrderId: provider === "razorpay" ? gatewayId : undefined, razorpayKeyId, stripeCheckoutUrl,
    };
  } catch {
    const { error: cleanupError } = await db.rpc("update_store_fulfillment", {
      p_id: id, p_status: "cancelled", p_tracking: null, p_carrier: null, p_actor: "Checkout",
    });
    if (cleanupError) console.error("Could not release inventory for order", orderNumber, cleanupError.code);
    return { success: false, error: "The payment service could not start checkout. No payment was collected." };
  }
}

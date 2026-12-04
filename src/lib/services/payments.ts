import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, hasStoreDatabase } from "@/lib/supabase/admin";
import { notifyAdminPaymentCaptured } from "./admin-notifications";
import type { Order, OrderItem } from "@/lib/types/database";

export interface RazorpayVerificationPayload {
  orderNumber: string;
  accessToken?: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export function hasMatchingSignature(secret: string, payload: string, signature: string) {
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;
  return timingSafeEqual(createHmac("sha256", secret).update(payload).digest(), Buffer.from(signature, "hex"));
}

export async function recordCapturedPayment(payment: {
  orderNumber: string; gatewayId: string; transactionId: string;
  provider: "razorpay" | "stripe"; amount: number; currency: string;
}) {
  if (!hasStoreDatabase() || !payment.orderNumber || !payment.gatewayId || !payment.transactionId || !Number.isFinite(payment.amount)) return false;
  const { data, error } = await createAdminClient().rpc("capture_store_payment", {
    p_number: payment.orderNumber, p_gateway: payment.gatewayId, p_transaction: payment.transactionId,
    p_provider: payment.provider, p_amount: payment.amount, p_currency: payment.currency,
  });
  if (error) {
    console.error("Payment reconciliation required", payment.orderNumber, error.code);
    return false;
  }
  if (data) {
    await notifyAdminPaymentCaptured({
      orderNumber: payment.orderNumber, paymentId: payment.transactionId, totalAmount: payment.amount,
      currency: payment.currency === "GBP" ? "GBP" : "INR", market: payment.currency === "GBP" ? "GB" : "IN",
      paymentProvider: payment.provider,
    }).catch(() => {});
  }
  return true;
}

export async function processRazorpayPaymentSuccess(payload: RazorpayVerificationPayload) {
  const failure = { success: false as const, verified: false, error: "Payment is awaiting confirmation from Razorpay." };
  const secret = process.env.RAZORPAY_KEY_SECRET;
  const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  if (!secret || !key || !hasMatchingSignature(secret, `${payload.razorpayOrderId}|${payload.razorpayPaymentId}`, payload.razorpaySignature)) return failure;

  const order = await getSecureOrderDetails(payload.orderNumber, payload.accessToken);
  if (!order.order) return failure;
  const authorization = Buffer.from(`${key}:${secret}`).toString("base64");
  const response = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(payload.razorpayPaymentId)}`, {
    headers: { Authorization: `Basic ${authorization}` }, signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) return failure;
  const payment = await response.json();
  if (payment.status !== "captured" || payment.order_id !== payload.razorpayOrderId) return failure;
  const success = await recordCapturedPayment({
    orderNumber: payload.orderNumber, gatewayId: payment.order_id, transactionId: payment.id,
    provider: "razorpay", amount: payment.amount / 100, currency: payment.currency,
  });
  return success ? { success: true as const, verified: true, orderNumber: payload.orderNumber, paymentStatus: "succeeded" } : failure;
}

export async function getSecureOrderDetails(rawOrderNumber: string, token?: string | null): Promise<{ order: (Order & { items: OrderItem[] }) | null; error?: string; status: number }> {
  const orderNumber = rawOrderNumber.replace(/\s+/g, "").toUpperCase();
  if (!orderNumber) return { order: null, error: "Missing order reference", status: 400 };
  if (!hasStoreDatabase()) return { order: null, error: "Order lookup is temporarily unavailable", status: 503 };

  const db = createAdminClient();
  const { data: order, error } = await db.from("orders")
    .select("*, items:order_items(*)").eq("order_number", orderNumber).maybeSingle();
  if (error) return { order: null, error: "Could not look up the order", status: 503 };
  if (!order) return { order: null, error: "Order not found", status: 404 };

  let accessToken: string | undefined;
  try { accessToken = JSON.parse(order.notes || "{}").access_token; } catch { /* Legacy order note. */ }
  const supplied = token?.trim();
  const matched = typeof accessToken === "string" && supplied && /^[a-f0-9]+$/i.test(supplied)
    && supplied.length === accessToken.length && timingSafeEqual(Buffer.from(supplied), Buffer.from(accessToken));
  if (!matched) {
    const client = await createClient();
    const { data: { user } } = await client.auth.getUser();
    if (!user || !order.customer_id) return { order: null, error: "Sign in to view this order", status: 403 };
    const { data: profile } = await client.from("customer_profiles").select("id")
      .eq("auth_user_id", user.id).eq("id", order.customer_id).maybeSingle();
    if (!profile) return { order: null, error: "Order not found in your account", status: 404 };
  }
  return { order: { ...order, notes: null, items: order.items ?? [] } as Order & { items: OrderItem[] }, status: 200 };
}

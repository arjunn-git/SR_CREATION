import type { OrderStatus, PaymentStatus } from "@/lib/types/database";

export const orderStatuses = [
  "pending_payment", "paid", "processing", "awaiting_fulfillment", "shipped", "delivered",
  "cancelled", "partially_refunded", "refunded",
] as const satisfies readonly OrderStatus[];

export function fulfillmentOptions(status: OrderStatus, payment: PaymentStatus, provider?: string): OrderStatus[] {
  if (provider === "cod" && payment === "pending") {
    if (status === "processing") return [status, "awaiting_fulfillment", "shipped", "cancelled"];
    if (status === "awaiting_fulfillment") return [status, "shipped", "cancelled"];
    if (status === "shipped") return [status, "delivered"];
  }
  if (status === "pending_payment" && payment !== "succeeded" && payment !== "processing") return [status, "cancelled"];
  if (payment !== "succeeded") return [status];
  if (status === "paid" || status === "processing") return [status, "awaiting_fulfillment", "shipped"];
  if (status === "awaiting_fulfillment") return [status, "shipped"];
  if (status === "shipped") return [status, "delivered"];
  return [status];
}

import { NextResponse } from "next/server";
import { hasMatchingSignature, recordCapturedPayment } from "@/lib/services/payments";

export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook unavailable" }, { status: 503 });
  const body = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";
  if (!hasMatchingSignature(secret, body, signature)) return NextResponse.json({ error: "Invalid signature" }, { status: 400 });

  try {
    const event = JSON.parse(body);
    const payment = event.payload?.payment?.entity;
    const order = event.payload?.order?.entity;
    if (!["payment.captured", "order.paid"].includes(event.event) || payment?.status !== "captured") return NextResponse.json({ received: true });
    const orderNumber = payment.notes?.order_number || order?.notes?.order_number || order?.receipt;
    if (!orderNumber) return NextResponse.json({ received: true });
    const saved = await recordCapturedPayment({
      orderNumber, gatewayId: payment.order_id, transactionId: payment.id, provider: "razorpay",
      amount: payment.amount / 100, currency: payment.currency,
    });
    return NextResponse.json({ received: saved }, { status: saved ? 200 : 503 });
  } catch {
    return NextResponse.json({ error: "Could not process the payment event" }, { status: 503 });
  }
}

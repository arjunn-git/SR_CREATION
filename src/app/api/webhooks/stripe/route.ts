import { NextResponse } from "next/server";
import { hasMatchingSignature, recordCapturedPayment } from "@/lib/services/payments";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook unavailable" }, { status: 503 });
  const body = await request.text();
  const fields = (request.headers.get("stripe-signature") || "").split(",").map((field) => field.trim());
  const timestamp = fields.find((field) => field.startsWith("t="))?.slice(2) || "";
  if (!/^\d+$/.test(timestamp) || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300
    || !fields.some((field) => field.startsWith("v1=") && hasMatchingSignature(secret, `${timestamp}.${body}`, field.slice(3)))) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    const event = JSON.parse(body);
    const session = event.data?.object;
    if (!["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(event.type)
      || session?.payment_status !== "paid" || !session.client_reference_id) return NextResponse.json({ received: true });
    const saved = await recordCapturedPayment({
      orderNumber: session.client_reference_id, gatewayId: session.id, transactionId: session.payment_intent || session.id,
      provider: "stripe", amount: session.amount_total / 100, currency: session.currency.toUpperCase(),
    });
    return NextResponse.json({ received: saved }, { status: saved ? 200 : 503 });
  } catch {
    return NextResponse.json({ error: "Could not process the payment event" }, { status: 503 });
  }
}

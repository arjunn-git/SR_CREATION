import { after, NextResponse } from "next/server";
import { z } from "zod";
import { processCheckout, type CheckoutPayload } from "@/lib/services/checkout";
import { recordActivity } from "@/lib/services/activity";
import { notifyAdminOrderPlaced } from "@/lib/services/admin-notifications";
import { resolveServerSession, getOrCreateCustomerProfile } from "@/lib/services/server-auth";
import { normalizeDeliveryAddress, deliveryAddressError } from "@/lib/config/delivery-address";
import { isSellingMarket } from "@/lib/config/market";
import { getPaymentAvailability } from "@/lib/services/payment-availability";
import { sendStoreWhatsApp } from "@/lib/services/whatsapp-notifications";
import { storeUrl } from "@/lib/config/store-brand";

const input = z.object({
  market: z.enum(["IN", "GB"]),
  items: z.array(z.object({ productId: z.string().max(70), variantId: z.string().max(70).nullish(), quantity: z.int().min(1).max(1000) })).min(1).max(50),
  recipientName: z.string(), phone: z.string(), line1: z.string(), line2: z.string().nullish(),
  city: z.string(), stateOrProvince: z.string(), postalCode: z.string(),
  countryCode: z.enum(["IN", "GB"]).optional(),
  promoCode: z.string().max(40).optional(),
  expectedTotal: z.number().nonnegative().optional(),
  method: z.enum(["online", "cod"]).default("online"),
  requestId: z.uuid().optional(),
});

export function GET(request: Request) {
  const market = new URL(request.url).searchParams.get("market") === "GB" ? "GB" : "IN";
  return NextResponse.json(getPaymentAvailability(market), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  try {
    const session = await resolveServerSession();
    if (!session?.authUserId || session.source !== "supabase") {
      return NextResponse.json({ error: "Sign in before checking out.", requireLogin: true }, { status: 401 });
    }
    if (!session.isEmailVerified) {
      return NextResponse.json({ error: "Verify your email before checking out.", requireEmailVerification: true }, { status: 403 });
    }

    const parsed = input.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Check the items and delivery details in your checkout." }, { status: 400 });
    const body = parsed.data;
    if (!isSellingMarket(body.market)) {
      return NextResponse.json({ error: "Online checkout is available for deliveries in India." }, { status: 400 });
    }
    if (body.countryCode && body.countryCode !== body.market) {
      return NextResponse.json({ error: "Use a delivery address for your selected market." }, { status: 400 });
    }

    const address = normalizeDeliveryAddress({
      recipient_name: body.recipientName, phone: body.phone, line1: body.line1, line2: body.line2,
      city: body.city, state_or_province: body.stateOrProvince, postal_code: body.postalCode, country_code: body.market,
    });
    const validation = address ? deliveryAddressError(address) : "Check the delivery address.";
    if (!address || validation) return NextResponse.json({ error: validation }, { status: 400 });

    const payment = getPaymentAvailability(body.market);
    if (body.method === "cod" && !body.requestId) return NextResponse.json({ error: "Reload checkout and try again." }, { status: 400 });
    if (body.method === "cod" ? !payment.cashOnDelivery : !payment.available) {
      return NextResponse.json({ error: "The selected payment method is temporarily unavailable." }, { status: 503 });
    }
    const provider = body.method === "cod" ? "cod" : payment.provider;

    const profile = await getOrCreateCustomerProfile(session);
    if (profile.auth_user_id !== session.authUserId) {
      return NextResponse.json({ error: "Could not verify your customer account." }, { status: 503 });
    }

    const order: CheckoutPayload = {
      ...body, recipientName: address.recipient_name, phone: address.phone, line1: address.line1, line2: address.line2 || undefined,
      city: address.city, stateOrProvince: address.state_or_province, postalCode: address.postal_code, countryCode: address.country_code,
      customerEmail: session.email, currency: body.market === "IN" ? "INR" : "GBP", paymentProvider: provider,
    };
    const result = await processCheckout(order, { id: profile.id, email: session.email });
    if (!result.success) return NextResponse.json({ error: result.error }, { status: 400 });

    const orderNumber = result.orderNumber;
    if (orderNumber && !result.reused) {
      after(async () => {
        await Promise.allSettled([
          recordActivity({
            type: "ORDER_CREATED", action: `Order placed: ${orderNumber}`, actor: order.recipientName, authUserId: session.authUserId || undefined,
            market: order.market, currency: order.currency, resourceType: "orders", resourceId: orderNumber,
            details: { orderNumber, totalAmount: result.totalAmount, paymentProvider: provider, itemsCount: order.items.length },
          }),
          notifyAdminOrderPlaced({
            orderNumber, totalAmount: result.totalAmount || 0, currency: order.currency, market: order.market,
            paymentProvider: provider, customerName: order.recipientName, customerEmail: session.email, phone: order.phone,
            shippingAddress: { line1: order.line1, city: order.city, stateOrProvince: order.stateOrProvince, postalCode: order.postalCode, countryCode: order.market },
          }),
          sendStoreWhatsApp("order", orderNumber, [
            `${order.currency} ${result.totalAmount} · ${provider === "cod" ? "Cash on delivery" : "Online payment pending"}.`,
            `Full order details: ${storeUrl}/admin-portal/orders?q=${orderNumber}`,
            `${order.recipientName}, ${order.phone}, ${session.email}.`,
            [order.line1, order.line2, order.city, order.stateOrProvince, order.postalCode].filter(Boolean).join(", "),
            result.items?.map((item) => `${item.quantity} × ${item.product_name} (${item.variant_name}) ${order.currency} ${item.total_price}`).join(", "),
          ].filter(Boolean).join(" · ")),
        ]);
      });
    }
    const { items: _items, reused: _reused, ...response } = result;
    return NextResponse.json(response);
  } catch {
    return NextResponse.json({ error: "Could not start checkout. Please try again." }, { status: 503 });
  }
}

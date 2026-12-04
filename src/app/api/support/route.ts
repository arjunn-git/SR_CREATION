import { verifyAdminRequest } from "@/lib/services/admin-auth";
import { after, NextResponse } from "next/server";
import { z } from "zod";
import { dispatchSupportInquiry, getSupportTickets } from "@/lib/services/support";
import { sendStoreWhatsApp } from "@/lib/services/whatsapp-notifications";
import { storeWhatsAppMessage } from "@/lib/config/store-brand";

const inquiry = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(254),
  orderNumber: z.string().trim().max(60).optional(),
  subject: z.string().trim().min(1).max(120),
  message: z.string().trim().min(1).max(2000),
});

export async function POST(request: Request) {
  try {
    const input = inquiry.safeParse(await request.json().catch(() => null));
    if (!input.success) return NextResponse.json({ error: "Check your name, email and enquiry details." }, { status: 400 });
    const body = input.data;
    const result = await dispatchSupportInquiry(body);

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 });
    }

    const details = [body.subject, `From ${body.name} (${body.email})`, body.orderNumber && `Order ${body.orderNumber}`, body.message]
      .filter(Boolean);
    after(async () => { await sendStoreWhatsApp("enquiry", result.ticketId, details.join(" · ")); });
    return NextResponse.json({ ...result, whatsappUrl: storeWhatsAppMessage([`Enquiry ${result.ticketId}`, ...details].join("\n")) });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error processing support inquiry";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function GET() {
  try {
    const auth = await verifyAdminRequest();
    if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: auth.status });
    const tickets = getSupportTickets();
    return NextResponse.json({
      success: true,
      destination: "onestore.auth@gmail.com",
      ticketsCount: tickets.length,
      tickets,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error retrieving support tickets";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

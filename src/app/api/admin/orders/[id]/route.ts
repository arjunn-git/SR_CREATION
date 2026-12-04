import { NextResponse } from "next/server";
import { z } from "zod";
import { openAdminData, adminDataError, orderProjection } from "@/lib/services/admin-data";
import { orderStatuses } from "@/lib/config/fulfillment";

type Context = { params: Promise<{ id: string }> };
const fulfillment = z.object({
  status: z.enum(orderStatuses), tracking_number: z.string().trim().max(120).optional(),
  carrier_name: z.string().trim().max(120).optional(),
  cash_collected: z.boolean().optional(),
});

export async function GET(_request: Request, context: Context) {
  const access = await openAdminData();
  if (access.response) return access.response;
  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  const { data, error } = await access.db.from("orders").select(orderProjection).eq("id", id).maybeSingle();
  if (error) return adminDataError(error, "orders");
  if (!data) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({ success: true, order: data });
}

export async function PUT(request: Request, context: Context) {
  const access = await openAdminData();
  if (access.response) return access.response;
  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  const input = fulfillment.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "Check the order status and tracking details." }, { status: 400 });
  if (input.data.cash_collected && input.data.status !== "delivered") {
    return NextResponse.json({ error: "Confirm cash collection with delivery." }, { status: 400 });
  }
  const changes = {
    p_id: id, p_tracking: input.data.tracking_number ?? null,
    p_carrier: input.data.carrier_name ?? null, p_actor: access.email,
  };
  const { data, error } = input.data.cash_collected
    ? await access.db.rpc("complete_store_cod_order", changes)
    : await access.db.rpc("update_store_fulfillment", { ...changes, p_status: input.data.status });
  if (error) return adminDataError(error, "orders");
  const { id: orderId, status, payment_status, shipping_address, updated_at } = data;
  return NextResponse.json({ success: true, order: { id: orderId, status, payment_status, shipping_address, updated_at } });
}

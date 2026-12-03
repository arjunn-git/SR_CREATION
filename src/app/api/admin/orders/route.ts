import { NextResponse } from "next/server";
import { openAdminData, adminDataError, orderProjection } from "@/lib/services/admin-data";
import { orderStatuses } from "@/lib/config/fulfillment";



export async function GET(request: Request) {
  const access = await openAdminData();
  if (access.response) return access.response;
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const q = searchParams.get("q")?.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 50);
  let query = access.db.from("orders").select(orderProjection).order("created_at", { ascending: false }).limit(250);
  if (status && orderStatuses.some((value) => value === status)) query = query.eq("status", status);
  if (q) query = query.ilike("order_number", `%${q}%`);
  const { data, error } = await query;
  if (error) return adminDataError(error, "orders");
  const orders = data.map(({ customer, ...order }) => ({
    ...order, customer_email: (Array.isArray(customer) ? customer[0] : customer)?.email ?? null,
  }));
  return NextResponse.json({ success: true, orders });
}

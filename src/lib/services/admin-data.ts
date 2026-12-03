import { NextResponse } from "next/server";
import { createAdminClient, hasStoreDatabase } from "@/lib/supabase/admin";
import { verifyAdminRequest } from "@/lib/services/admin-auth";

export async function openAdminData() {
  const auth = await verifyAdminRequest();
  if (!auth.authorized) {
    return { response: NextResponse.json({ error: auth.error }, { status: auth.status }) } as const;
  }
  if (!hasStoreDatabase()) {
    return { response: NextResponse.json({ error: "Connect the Supabase database to manage live store data." }, { status: 503 }) } as const;
  }
  return { db: createAdminClient(), email: auth.email } as const;
}

const schemaErrors = ["PGRST202", "PGRST205", "PGRST200", "42P01", "42703", "42883"];

const setupMessages = {
  catalog: "The product catalog needs database setup. Apply the catalog migration in Supabase and try again.",
  orders: "Orders need database setup. Apply the store operations migration in Supabase and try again.",
  settings: "Storefront settings need database setup. Apply the store operations migration in Supabase and try again.",
};

export function adminDataError(error: { code?: string; message: string }, scope?: keyof typeof setupMessages) {
  if (scope && schemaErrors.includes(error.code || "")) {
    return NextResponse.json({ error: setupMessages[scope], code: `${scope}_setup_required` }, { status: 503 });
  }
  if (error.code === "PGRST202") return NextResponse.json({ error: "Apply the latest Shri Radha Creation database migration." }, { status: 503 });
  if (error.code === "23505") return NextResponse.json({ error: "That SKU, name, or slug is already in use." }, { status: 409 });
  if (error.code === "P0002") return NextResponse.json({ error: "The record no longer exists." }, { status: 404 });
  if (error.code === "23514" || error.code === "23503" || error.code === "P0001") {
    return NextResponse.json({ error: error.message }, { status: 409 });
  }
  console.error("Store database operation failed", error.code);
  return NextResponse.json({ error: "The store database could not complete that request." }, { status: 503 });
}

export const orderProjection = "id,order_number,status,payment_status,currency,subtotal,discount_amount,shipping_fee,total_amount,created_at,updated_at,shipping_address,payment_provider,customer:customer_profiles(email),items:order_items(*)";

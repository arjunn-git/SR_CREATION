import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { openAdminData, adminDataError } from "@/lib/services/admin-data";
import { catalogFields, catalogProductSelect } from "@/lib/services/admin-catalog";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const access = await openAdminData();
  if (access.response) return access.response;
  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  const { data, error } = await access.db.from("products").select(catalogProductSelect).eq("id", id).maybeSingle();
  if (error) return adminDataError(error, "catalog");
  if (!data) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  return NextResponse.json({ success: true, product: data });
}

export async function PUT(request: Request, context: Context) {
  const access = await openAdminData();
  if (access.response) return access.response;
  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  const parsed = catalogFields.partial().safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Check the product fields, prices and variant details." }, { status: 400 });
  const { variants, ...product } = parsed.data;
  const { error } = await access.db.rpc("save_store_product", { p_id: id, p_product: { ...product, available_in_gb: false }, p_variants: variants ?? null });
  if (error) return adminDataError(error, "catalog");
  revalidatePath("/");
  return NextResponse.json({ success: true });
}

export async function DELETE(_request: Request, context: Context) {
  const access = await openAdminData();
  if (access.response) return access.response;
  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  const { data, error } = await access.db.rpc("remove_store_product", { p_id: id });
  if (error) return adminDataError(error, "catalog");
  revalidatePath("/");
  return NextResponse.json({ success: true, id, action: data });
}

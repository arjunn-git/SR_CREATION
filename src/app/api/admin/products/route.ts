import { NextResponse } from "next/server";
import { openAdminData, adminDataError } from "@/lib/services/admin-data";
import { catalogProductSelect, createCatalogProduct, slugify } from "@/lib/services/admin-catalog";

export async function GET(request: Request) {
  const access = await openAdminData();
  if (access.response) return access.response;
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const market = searchParams.get("market");
  const q = searchParams.get("q")?.trim().toLowerCase();
  let query = access.db.from("products").select(catalogProductSelect).order("created_at", { ascending: false });
  if (status && status !== "all") query = query.eq("status", status);
  if (market === "IN" || market === "GB") query = query.eq(market === "IN" ? "available_in_in" : "available_in_gb", true);
  const { data, error } = await query;
  if (error) return adminDataError(error);
  const products = q ? data.filter((item) => `${item.name} ${item.sku} ${item.description}`.toLowerCase().includes(q)) : data;
  return NextResponse.json({ success: true, products });
}

export async function POST(request: Request) {
  const access = await openAdminData();
  if (access.response) return access.response;
  const parsed = createCatalogProduct.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Check the product fields, prices and variant details." }, { status: 400 });
  const { variants, ...product } = parsed.data;
  const slug = product.slug || slugify(product.name);
  if (!slug) return NextResponse.json({ error: "Enter a URL slug using letters or numbers." }, { status: 400 });

  const { data, error } = await access.db.rpc("save_store_product", {
    p_id: null,
    p_product: { ...product, slug },
    p_variants: variants || [{ name: "Standard", sku: `${product.sku}-STD`, inventory_count: 0, low_stock_threshold: 5, options: {} }],
  });
  if (error) return adminDataError(error);
  return NextResponse.json({ success: true, product: { id: data, slug } }, { status: 201 });
}

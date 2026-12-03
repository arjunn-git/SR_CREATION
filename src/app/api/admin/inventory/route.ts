import { NextResponse } from "next/server";
import { openAdminData, adminDataError } from "@/lib/services/admin-data";

export async function GET(request: Request) {
  const access = await openAdminData();
  if (access.response) return access.response;
  const { searchParams } = new URL(request.url);
  const lowStockOnly = searchParams.get("lowStock") === "true";
  const q = searchParams.get("q")?.trim().toLowerCase();
  const [variants, movements] = await Promise.all([
    access.db.from("product_variants").select("*, product:products(id,name,sku,images,status)").order("created_at", { ascending: false }),
    access.db.from("inventory_movements").select("*, variant:product_variants(sku,name)").order("created_at", { ascending: false }).limit(30),
  ]);
  if (variants.error) return adminDataError(variants.error, "catalog");
  if (movements.error) return adminDataError(movements.error, "catalog");
  const items = variants.data.map((variant) => {
    const product = Array.isArray(variant.product) ? variant.product[0] : variant.product;
    return {
      ...variant, product_name: product?.name || "", product_sku: product?.sku || "",
      variant_name: variant.name, image: product?.images?.[0] || null, status: product?.status || "draft",
      is_low_stock: variant.inventory_count <= variant.low_stock_threshold,
    };
  }).filter((item) => (!lowStockOnly || item.is_low_stock)
    && (!q || `${item.product_name} ${item.variant_name} ${item.sku}`.toLowerCase().includes(q)));
  return NextResponse.json({ success: true, items, movements: movements.data });
}

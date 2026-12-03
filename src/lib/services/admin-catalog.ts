import { z } from "zod";

const amount = z.number().finite().min(0).max(9_999_999);
const nullableAmount = amount.nullable();
const variant = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(1).max(120),
  sku: z.string().trim().min(1).max(80).transform((value) => value.toUpperCase()),
  price_inr_adjustment: z.number().finite().default(0),
  price_gbp_adjustment: z.number().finite().default(0),
  cost_price_inr: amount.default(0),
  cost_price_gbp: amount.default(0),
  inventory_count: z.int().min(0).max(1_000_000).default(0),
  low_stock_threshold: z.int().min(0).max(1_000_000).default(5),
  options: z.record(z.string(), z.string()).default({}),
});

export const catalogFields = z.object({
  name: z.string().trim().min(1).max(160),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(140),
  sku: z.string().trim().min(1).max(80).transform((value) => value.toUpperCase()),
  description: z.string().max(8000),
  category_id: z.uuid().nullable(),
  images: z.array(z.string().max(2048).refine((value) => /^https:\/\//i.test(value) || /^\/images\//.test(value) || /^\/uploads\/products\//.test(value))).max(20),
  price_inr: amount,
  price_gbp: amount,
  compare_at_price_inr: nullableAmount,
  compare_at_price_gbp: nullableAmount,
  cost_price_inr: amount,
  cost_price_gbp: amount,
  supplier_name: z.string().trim().max(200).nullable(),
  shipping_info: z.string().trim().max(1000).nullable(),
  available_in_in: z.boolean(),
  available_in_gb: z.boolean(),
  is_test_data: z.boolean(),
  is_featured: z.boolean(),
  status: z.enum(["draft", "active", "archived"]),
  seo_title: z.string().max(160).nullable(),
  seo_description: z.string().max(500).nullable(),
  variants: z.array(variant).min(1).max(100),
});

export const createCatalogProduct = catalogFields.partial().required({ name: true, sku: true, price_inr: true });
export const catalogProductSelect = "*, category:categories(*), variants:product_variants(*)";

export function slugify(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

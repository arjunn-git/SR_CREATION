import { storefrontMarket } from "@/lib/config/market";
import { createPublicClient } from "@/lib/supabase/public";
import { isLiveSupabaseConfigured } from "@/lib/services/auth";
import type { Product, ProductVariant, Category } from "@/lib/types/database";

// Fallback seed catalog for Shri Radha Creation (S R Creation)
export const FALLBACK_CATEGORIES: Category[] = [
  {
    id: "c1000000-0000-0000-0000-000000000001",
    slug: "college-uniforms",
    name: "College Uniforms",
    description: "Direct-from-manufacturer college uniforms, blazers, shirts, and tailored trousers.",
    image_url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80",
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "c2000000-0000-0000-0000-000000000002",
    slug: "school-uniforms",
    name: "School Uniforms",
    description: "Durable, breathable school uniform sets, skirts, tunics, shirts, and custom housewear.",
    image_url: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80",
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "c3000000-0000-0000-0000-000000000003",
    slug: "cord-sets",
    name: "Co-ord Sets & Casuals",
    description: "Trendy 2-piece co-ord sets, everyday kurtis, and comfortable casual dresses.",
    image_url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80",
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "c4000000-0000-0000-0000-000000000004",
    slug: "jeans-bottomwear",
    name: "Jeans & Bottomwear",
    description: "High-rise denim jeans, flared palazzos, and everyday bottomwear crafted for comfort.",
    image_url: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&q=80",
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "c5000000-0000-0000-0000-000000000005",
    slug: "lehengas",
    name: "Lehengas",
    description: "Handcrafted bridal, festive, and sangeet lehengas with intricate embroidery.",
    image_url: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=800&q=80",
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "c6000000-0000-0000-0000-000000000006",
    slug: "party-wear",
    name: "Party Wear",
    description: "Designer party gowns, embroidered kurti sets, and festive occasion wear.",
    image_url: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80",
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "c7000000-0000-0000-0000-000000000007",
    slug: "bandarwar-custom",
    name: "Bandarwar & Custom",
    description: "Handmade 3-feet Bandarwar torans and customized bulk or boutique tailoring orders.",
    image_url: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&q=80",
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

export const FALLBACK_PRODUCTS: (Product & { variants: ProductVariant[]; category?: Category })[] = [
  {
    id: "p1000000-0000-0000-0000-000000000001",
    slug: "college-uniform-blazer-set",
    name: "Tailored College Uniform Blazer & Trouser Set",
    description: "Direct-from-manufacturer college uniform set crafted from breathable poly-viscose suiting fabric. Wrinkle-resistant, custom-crested, and built for all-day campus comfort.",
    category_id: "c1000000-0000-0000-0000-000000000001",
    images: [
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80",
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&q=80",
    ],
    price_inr: 1899.0,
    compare_at_price_inr: 2499.0,
    price_gbp: 22.0,
    compare_at_price_gbp: 29.0,
    sku: "SRC-COL-001",
    status: "active",
    is_featured: true,
    seo_title: "Tailored College Uniform Blazer Set — Shri Radha Creation",
    seo_description: "Manufacturer-direct college uniform blazer and trouser sets in Agra.",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: FALLBACK_CATEGORIES[0],
    variants: [
      { id: "v1000000-0000-0000-0000-000000000001", product_id: "p1000000-0000-0000-0000-000000000001", name: "Navy Blue / M", sku: "SRC-COL-001-NVY-M", price_inr_adjustment: 0, price_gbp_adjustment: 0, inventory_count: 45, low_stock_threshold: 10, options: { Color: "Navy Blue", Size: "M" }, created_at: new Date().toISOString() },
      { id: "v1000000-0000-0000-0000-000000000002", product_id: "p1000000-0000-0000-0000-000000000001", name: "Charcoal Grey / L", sku: "SRC-COL-001-GRY-L", price_inr_adjustment: 0, price_gbp_adjustment: 0, inventory_count: 30, low_stock_threshold: 10, options: { Color: "Charcoal Grey", Size: "L" }, created_at: new Date().toISOString() },
    ],
  },
  {
    id: "p2000000-0000-0000-0000-000000000002",
    slug: "complete-school-uniform-set",
    name: "Complete School Uniform Shirt & Skirt/Trouser Set",
    description: "Soft cotton-blend school uniform engineered for daily wear and easy washing. Reinforced stitching, colorfast fabric, and available for all Agra & UP schools.",
    category_id: "c2000000-0000-0000-0000-000000000002",
    images: [
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80",
    ],
    price_inr: 899.0,
    compare_at_price_inr: 1199.0,
    price_gbp: 12.0,
    compare_at_price_gbp: 16.0,
    sku: "SRC-SCH-002",
    status: "active",
    is_featured: true,
    seo_title: "Complete School Uniform Set — Shri Radha Creation",
    seo_description: "Durable cotton-blend school uniforms manufactured by Shri Radha Creation.",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: FALLBACK_CATEGORIES[1],
    variants: [
      { id: "v2000000-0000-0000-0000-000000000001", product_id: "p2000000-0000-0000-0000-000000000002", name: "White & Navy / Age 10-12", sku: "SRC-SCH-002-A", price_inr_adjustment: 0, price_gbp_adjustment: 0, inventory_count: 60, low_stock_threshold: 10, options: { Size: "Age 10-12" }, created_at: new Date().toISOString() },
      { id: "v2000000-0000-0000-0000-000000000002", product_id: "p2000000-0000-0000-0000-000000000002", name: "White & Navy / Age 13-15", sku: "SRC-SCH-002-B", price_inr_adjustment: 100, price_gbp_adjustment: 1, inventory_count: 50, low_stock_threshold: 10, options: { Size: "Age 13-15" }, created_at: new Date().toISOString() },
    ],
  },
  {
    id: "p3000000-0000-0000-0000-000000000003",
    slug: "floral-cotton-cord-set",
    name: "Printed Cotton Co-ord Set (2-Piece)",
    description: "Effortless 2-piece casual co-ord set in breathable pure cotton. Features a relaxed-fit button-down top and matching straight-leg trousers.",
    category_id: "c3000000-0000-0000-0000-000000000003",
    images: [
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80",
    ],
    price_inr: 1299.0,
    compare_at_price_inr: 1699.0,
    price_gbp: 16.0,
    compare_at_price_gbp: 22.0,
    sku: "SRC-CRD-003",
    status: "active",
    is_featured: true,
    seo_title: "Printed Cotton Co-ord Set — Shri Radha Creation",
    seo_description: "Trendy 2-piece cotton co-ord sets for casual and college wear.",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: FALLBACK_CATEGORIES[2],
    variants: [
      { id: "v3000000-0000-0000-0000-000000000001", product_id: "p3000000-0000-0000-0000-000000000003", name: "Crimson Floral / M", sku: "SRC-CRD-003-M", price_inr_adjustment: 0, price_gbp_adjustment: 0, inventory_count: 25, low_stock_threshold: 5, options: { Size: "M" }, created_at: new Date().toISOString() },
      { id: "v3000000-0000-0000-0000-000000000002", product_id: "p3000000-0000-0000-0000-000000000003", name: "Midnight Navy / L", sku: "SRC-CRD-003-L", price_inr_adjustment: 0, price_gbp_adjustment: 0, inventory_count: 18, low_stock_threshold: 5, options: { Size: "L" }, created_at: new Date().toISOString() },
    ],
  },
  {
    id: "p4000000-0000-0000-0000-000000000004",
    slug: "high-rise-stretch-denim-jeans",
    name: "High-Rise Stretch Denim Jeans",
    description: "Everyday comfort-stretch denim jeans with a flattering high-rise waist and clean straight-leg silhouette. Pairs effortlessly with kurtis and casual tops.",
    category_id: "c4000000-0000-0000-0000-000000000004",
    images: [
      "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&q=80",
    ],
    price_inr: 1099.0,
    compare_at_price_inr: 1499.0,
    price_gbp: 14.0,
    compare_at_price_gbp: 19.0,
    sku: "SRC-JNS-004",
    status: "active",
    is_featured: true,
    seo_title: "High-Rise Stretch Denim Jeans — Shri Radha Creation",
    seo_description: "Comfortable stretch denim jeans and bottomwear from Shri Radha Creation.",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: FALLBACK_CATEGORIES[3],
    variants: [
      { id: "v4000000-0000-0000-0000-000000000001", product_id: "p4000000-0000-0000-0000-000000000004", name: "Classic Indigo / 28", sku: "SRC-JNS-004-28", price_inr_adjustment: 0, price_gbp_adjustment: 0, inventory_count: 32, low_stock_threshold: 5, options: { Size: "28" }, created_at: new Date().toISOString() },
      { id: "v4000000-0000-0000-0000-000000000002", product_id: "p4000000-0000-0000-0000-000000000004", name: "Classic Indigo / 30", sku: "SRC-JNS-004-30", price_inr_adjustment: 0, price_gbp_adjustment: 0, inventory_count: 28, low_stock_threshold: 5, options: { Size: "30" }, created_at: new Date().toISOString() },
    ],
  },
  {
    id: "p5000000-0000-0000-0000-000000000005",
    slug: "embroidered-festive-lehenga-choli",
    name: "Embroidered Festive Lehenga Choli",
    description: "Statement flared lehenga with intricate zari and mirror work, paired with a tailored choli and net dupatta. Ideal for weddings, sangeet, and festive celebrations.",
    category_id: "c5000000-0000-0000-0000-000000000005",
    images: [
      "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=800&q=80",
    ],
    price_inr: 4499.0,
    compare_at_price_inr: 5999.0,
    price_gbp: 52.0,
    compare_at_price_gbp: 68.0,
    sku: "SRC-LEH-005",
    status: "active",
    is_featured: true,
    seo_title: "Embroidered Festive Lehenga Choli — Shri Radha Creation",
    seo_description: "Designer bridal and festive lehengas available at our Agra outlets.",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: FALLBACK_CATEGORIES[4],
    variants: [
      { id: "v5000000-0000-0000-0000-000000000001", product_id: "p5000000-0000-0000-0000-000000000005", name: "Midnight Black & Gold / Free Size", sku: "SRC-LEH-005-BLK", price_inr_adjustment: 0, price_gbp_adjustment: 0, inventory_count: 12, low_stock_threshold: 3, options: { Color: "Midnight Black" }, created_at: new Date().toISOString() },
    ],
  },
  {
    id: "p6000000-0000-0000-0000-000000000006",
    slug: "designer-party-wear-kurti-set",
    name: "Designer Party Wear Kurti & Dupatta Set",
    description: "Graceful straight-cut party wear kurti with delicate hand-embroidered yoke, matching trousers, and organza dupatta.",
    category_id: "c6000000-0000-0000-0000-000000000006",
    images: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80",
    ],
    price_inr: 2199.0,
    compare_at_price_inr: 2799.0,
    price_gbp: 26.0,
    compare_at_price_gbp: 34.0,
    sku: "SRC-PTY-006",
    status: "active",
    is_featured: true,
    seo_title: "Designer Party Wear Kurti Set — Shri Radha Creation",
    seo_description: "Elegant party wear kurtis and occasion dresses from Shri Radha Creation.",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: FALLBACK_CATEGORIES[5],
    variants: [
      { id: "v6000000-0000-0000-0000-000000000001", product_id: "p6000000-0000-0000-0000-000000000006", name: "Champagne Gold / M", sku: "SRC-PTY-006-M", price_inr_adjustment: 0, price_gbp_adjustment: 0, inventory_count: 20, low_stock_threshold: 5, options: { Size: "M" }, created_at: new Date().toISOString() },
      { id: "v6000000-0000-0000-0000-000000000002", product_id: "p6000000-0000-0000-0000-000000000006", name: "Champagne Gold / L", sku: "SRC-PTY-006-L", price_inr_adjustment: 0, price_gbp_adjustment: 0, inventory_count: 15, low_stock_threshold: 5, options: { Size: "L" }, created_at: new Date().toISOString() },
    ],
  },
  {
    id: "p7000000-0000-0000-0000-000000000007",
    slug: "handmade-bandarwar-3-feet",
    name: "Handmade Festive Bandarwar Toran (3 Feet)",
    description: "Artisanal 3-feet handmade Bandarwar door hanging crafted with traditional beads, gota patti, and vibrant festive tassels. Custom sizes available on order.",
    category_id: "c7000000-0000-0000-0000-000000000007",
    images: [
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&q=80",
    ],
    price_inr: 599.0,
    compare_at_price_inr: 799.0,
    price_gbp: 8.0,
    compare_at_price_gbp: 11.0,
    sku: "SRC-BND-007",
    status: "active",
    is_featured: true,
    seo_title: "Handmade Bandarwar Toran 3 Feet — Shri Radha Creation",
    seo_description: "Handmade 3-feet Bandarwar torans and custom festive decor.",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    category: FALLBACK_CATEGORIES[6],
    variants: [
      { id: "v7000000-0000-0000-0000-000000000001", product_id: "p7000000-0000-0000-0000-000000000007", name: "3 Feet Standard", sku: "SRC-BND-007-3FT", price_inr_adjustment: 0, price_gbp_adjustment: 0, inventory_count: 40, low_stock_threshold: 8, options: { Size: "3 Feet" }, created_at: new Date().toISOString() },
    ],
  },
];

type PublicCatalogProduct = Product & { category?: Category; variants: ProductVariant[] };

const publicCatalogSelect =
  "id,slug,name,description,category_id,images,price_inr,compare_at_price_inr,price_gbp,compare_at_price_gbp,sku,status,seo_title,seo_description,is_featured,is_test_data,available_in_in,available_in_gb,shipping_info,created_at,updated_at,category:categories(*),variants:product_variants(id,product_id,name,sku,price_inr_adjustment,price_gbp_adjustment,inventory_count,low_stock_threshold,options,created_at)";

export async function getProducts(options?: {
  categorySlug?: string;
  searchQuery?: string;
  featuredOnly?: boolean;
  market?: "IN" | "GB";
}) {
  const effectiveOptions = { ...options, market: storefrontMarket(options?.market) };

  if (!isLiveSupabaseConfigured()) {
    return filterFallbackProducts(effectiveOptions);
  }

  try {
    const supabase = createPublicClient();
    let query = supabase
      .from("products")
      .select(publicCatalogSelect)
      .eq("status", "active").or("is_test_data.is.null,is_test_data.eq.false");

    if (effectiveOptions.market === "IN") {
      query = query.or("available_in_in.is.null,available_in_in.eq.true");
    } else if (effectiveOptions.market === "GB") {
      query = query.eq("available_in_gb", true);
    }

    if (effectiveOptions.featuredOnly) {
      query = query.eq("is_featured", true);
    }

    const { data, error } = await query.overrideTypes<PublicCatalogProduct[], { merge: false }>();
    if (error || !data) {
      return filterFallbackProducts(effectiveOptions);
    }

    let results = data;
    if (effectiveOptions.categorySlug) {
      results = results.filter((p) => p.category?.slug === effectiveOptions.categorySlug);
    }
    if (effectiveOptions.searchQuery) {
      const q = effectiveOptions.searchQuery.toLowerCase();
      results = results.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.category?.name?.toLowerCase().includes(q)
      );
    }

    return results;
  } catch {
    return filterFallbackProducts(effectiveOptions);
  }
}

export async function getProductBySlug(slug: string) {
  if (!isLiveSupabaseConfigured()) {
    return FALLBACK_PRODUCTS.find((p) => p.slug === slug) || null;
  }

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("products")
      .select(publicCatalogSelect)
      .eq("slug", slug)
      .eq("status", "active")
      .or("is_test_data.is.null,is_test_data.eq.false")
      .or("available_in_in.is.null,available_in_in.eq.true")
      .maybeSingle().overrideTypes<PublicCatalogProduct, { merge: false }>();

    if (error) return FALLBACK_PRODUCTS.find((p) => p.slug === slug) || null;
    return data;
  } catch {
    return FALLBACK_PRODUCTS.find((p) => p.slug === slug) || null;
  }
}

export async function getCategories(_market?: "IN" | "GB"): Promise<Category[]> {
  if (isLiveSupabaseConfigured()) {
    try {
      const { data, error } = await createPublicClient().from("categories").select("*")
        .eq("is_active", true).order("name");
      if (!error && data) return data;
    } catch {
      // The read-only catalog remains available before the database is configured.
    }
  }
  return FALLBACK_CATEGORIES;
}

export async function getCategoryBySlug(slug: string) {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) || null;
}

function filterFallbackProducts(options?: {
  categorySlug?: string;
  searchQuery?: string;
  featuredOnly?: boolean;
  market?: "IN" | "GB";
}) {
  let list = [...FALLBACK_PRODUCTS];

  if (options?.market === "IN") {
    list = list.filter((p) => p.available_in_in !== false);
  } else if (options?.market === "GB") {
    list = list.filter((p) => p.available_in_gb !== false);
  }

  if (options?.featuredOnly) {
    list = list.filter((p) => p.is_featured);
  }

  if (options?.categorySlug) {
    list = list.filter((p) => p.category?.slug === options.categorySlug);
  }

  if (options?.searchQuery) {
    const q = options.searchQuery.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category?.name.toLowerCase().includes(q)
    );
  }

  return list;
}

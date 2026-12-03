-- Restore the catalog in projects that have Auth and customer profiles but lack commerce tables.
-- Safe to rerun. Existing products, prices, customer accounts and orders are retained.
BEGIN;

CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  images TEXT[] DEFAULT '{}',
  price_inr NUMERIC(12, 2) NOT NULL,
  compare_at_price_inr NUMERIC(12, 2),
  price_gbp NUMERIC(12, 2) NOT NULL,
  compare_at_price_gbp NUMERIC(12, 2),
  sku TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('draft', 'active', 'archived')),
  seo_title TEXT,
  seo_description TEXT,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sku TEXT UNIQUE NOT NULL,
  price_inr_adjustment NUMERIC(12, 2) DEFAULT 0.00,
  price_gbp_adjustment NUMERIC(12, 2) DEFAULT 0.00,
  inventory_count INT NOT NULL DEFAULT 0 CHECK (inventory_count >= 0),
  low_stock_threshold INT NOT NULL DEFAULT 5,
  options JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS cost_price_inr NUMERIC(12, 2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS cost_price_gbp NUMERIC(12, 2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS supplier_name TEXT,
  ADD COLUMN IF NOT EXISTS available_in_in BOOLEAN DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS available_in_gb BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS shipping_info TEXT;

ALTER TABLE public.product_variants
  ADD COLUMN IF NOT EXISTS cost_price_inr NUMERIC(12, 2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS cost_price_gbp NUMERIC(12, 2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS reserved_count INT NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.inventory_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
  change_amount INT NOT NULL,
  previous_count INT NOT NULL,
  new_count INT NOT NULL,
  reason TEXT NOT NULL,
  performed_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_test_data boolean DEFAULT false;
ALTER TABLE public.products ALTER COLUMN available_in_gb SET DEFAULT false;
GRANT SELECT ON public.categories TO anon, authenticated;
REVOKE SELECT ON public.products, public.product_variants FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, slug, name, description, category_id, images, price_inr, compare_at_price_inr,
  price_gbp, compare_at_price_gbp, sku, status, seo_title, seo_description, is_featured, is_test_data,
  available_in_in, available_in_gb, shipping_info, created_at, updated_at) ON public.products TO anon, authenticated;
GRANT SELECT (id, product_id, name, sku, price_inr_adjustment, price_gbp_adjustment, inventory_count,
  low_stock_threshold, options, created_at) ON public.product_variants TO anon, authenticated;
GRANT ALL ON public.categories, public.products, public.product_variants, public.inventory_movements TO service_role;

DROP POLICY IF EXISTS "Public read active categories" ON public.categories;
CREATE POLICY "Public read active categories" ON public.categories FOR SELECT TO anon, authenticated
  USING (is_active);
DROP POLICY IF EXISTS "Public read active products" ON public.products;
CREATE POLICY "Public read active products" ON public.products FOR SELECT TO anon, authenticated
  USING (status = 'active' AND coalesce(available_in_in, true) AND NOT coalesce(is_test_data, false));
DROP POLICY IF EXISTS "Public read product variants" ON public.product_variants;
DROP POLICY IF EXISTS "Public read of variants" ON public.product_variants;
CREATE POLICY "Public read product variants" ON public.product_variants FOR SELECT TO anon, authenticated
  USING (EXISTS (
    SELECT 1 FROM public.products p
    WHERE p.id = product_id AND p.status = 'active' AND coalesce(p.available_in_in, true)
      AND NOT coalesce(p.is_test_data, false)
  ));

CREATE OR REPLACE FUNCTION public.save_store_product(p_id uuid, p_product jsonb, p_variants jsonb DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_product public.products;
  v_variant public.product_variants;
  v_fields jsonb;
  v_variant_id uuid;
  v_keep uuid[] := '{}';
BEGIN
  IF p_id IS NOT NULL THEN
    SELECT * INTO STRICT v_product FROM products WHERE id = p_id FOR UPDATE;
  ELSE
    v_product := jsonb_populate_record(NULL::public.products, '{
      "description":"","images":[],"status":"draft","price_inr":0,"price_gbp":0,
      "cost_price_inr":0,"cost_price_gbp":0,"available_in_in":true,
      "available_in_gb":false,"is_featured":false,"is_test_data":false
    }'::jsonb);
  END IF;

  v_product := jsonb_populate_record(v_product, p_product);
  IF p_id IS NULL THEN
    INSERT INTO products(name, slug, description, category_id, images, price_inr, compare_at_price_inr,
      price_gbp, compare_at_price_gbp, sku, status, seo_title, seo_description, is_featured, cost_price_inr,
      cost_price_gbp, supplier_name, available_in_in, available_in_gb, shipping_info, is_test_data)
    VALUES (v_product.name, v_product.slug, v_product.description, v_product.category_id, v_product.images,
      v_product.price_inr, v_product.compare_at_price_inr, v_product.price_gbp, v_product.compare_at_price_gbp,
      v_product.sku, v_product.status, v_product.seo_title, v_product.seo_description, v_product.is_featured,
      v_product.cost_price_inr, v_product.cost_price_gbp, v_product.supplier_name, v_product.available_in_in,
      v_product.available_in_gb, v_product.shipping_info, v_product.is_test_data) RETURNING id INTO p_id;
  ELSE
    UPDATE products SET name = v_product.name, slug = v_product.slug, description = v_product.description,
      category_id = v_product.category_id, images = v_product.images, price_inr = v_product.price_inr,
      compare_at_price_inr = v_product.compare_at_price_inr, price_gbp = v_product.price_gbp,
      compare_at_price_gbp = v_product.compare_at_price_gbp, sku = v_product.sku, status = v_product.status,
      seo_title = v_product.seo_title, seo_description = v_product.seo_description,
      is_featured = v_product.is_featured, cost_price_inr = v_product.cost_price_inr,
      cost_price_gbp = v_product.cost_price_gbp, supplier_name = v_product.supplier_name,
      available_in_in = v_product.available_in_in, available_in_gb = v_product.available_in_gb,
      shipping_info = v_product.shipping_info, is_test_data = v_product.is_test_data, updated_at = now()
    WHERE id = p_id;
  END IF;

  IF p_variants IS NOT NULL THEN
    FOR v_fields IN SELECT value FROM jsonb_array_elements(p_variants) LOOP
      v_variant := jsonb_populate_record(NULL::public.product_variants, v_fields);
      IF v_variant.id IS NULL THEN
        INSERT INTO product_variants(product_id, name, sku, price_inr_adjustment, price_gbp_adjustment,
          cost_price_inr, cost_price_gbp, inventory_count, low_stock_threshold, options)
        VALUES (p_id, v_variant.name, v_variant.sku, v_variant.price_inr_adjustment, v_variant.price_gbp_adjustment,
          v_variant.cost_price_inr, v_variant.cost_price_gbp, v_variant.inventory_count,
          v_variant.low_stock_threshold, v_variant.options) RETURNING id INTO v_variant_id;
      ELSE
        UPDATE product_variants SET name = v_variant.name, sku = v_variant.sku,
          price_inr_adjustment = v_variant.price_inr_adjustment, price_gbp_adjustment = v_variant.price_gbp_adjustment,
          low_stock_threshold = v_variant.low_stock_threshold, options = v_variant.options,
          cost_price_inr = v_variant.cost_price_inr, cost_price_gbp = v_variant.cost_price_gbp
        WHERE id = v_variant.id AND product_id = p_id RETURNING id INTO v_variant_id;
        IF NOT FOUND THEN RAISE EXCEPTION 'Variant does not belong to this product.'; END IF;
      END IF;
      v_keep := array_append(v_keep, v_variant_id);
    END LOOP;

    IF to_regclass('public.order_items') IS NOT NULL AND to_regclass('public.orders') IS NOT NULL THEN
      IF EXISTS (
        SELECT 1 FROM product_variants v JOIN order_items i ON i.variant_id = v.id JOIN orders o ON o.id = i.order_id
        WHERE v.product_id = p_id AND NOT (v.id = ANY(v_keep)) AND o.status::text = 'pending_payment'
      ) THEN
        RAISE EXCEPTION 'A removed variant is linked to an order awaiting payment.';
      END IF;
    END IF;
    DELETE FROM product_variants WHERE product_id = p_id AND NOT (id = ANY(v_keep));
  END IF;
  RETURN p_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.adjust_store_inventory(p_id uuid, p_count integer, p_reason text, p_actor text)
RETURNS jsonb LANGUAGE plpgsql SET search_path = public AS $$
DECLARE v_previous integer;
BEGIN
  SELECT inventory_count INTO STRICT v_previous FROM product_variants WHERE id = p_id FOR UPDATE;
  UPDATE product_variants SET inventory_count = p_count WHERE id = p_id;
  INSERT INTO inventory_movements(variant_id, change_amount, previous_count, new_count, reason, performed_by)
  VALUES (p_id, p_count - v_previous, v_previous, p_count, p_reason, p_actor);
  RETURN jsonb_build_object('previous_count', v_previous, 'new_count', p_count, 'change_amount', p_count - v_previous);
END;
$$;

-- Remove unused listings while retaining any product linked to an order.
CREATE OR REPLACE FUNCTION public.remove_store_product(p_id uuid)
RETURNS text LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  PERFORM id FROM products WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product does not exist.' USING ERRCODE = 'P0002';
  END IF;
  PERFORM id FROM product_variants WHERE product_id = p_id ORDER BY id FOR UPDATE;

  IF to_regclass('public.order_items') IS NOT NULL THEN
    IF EXISTS (
      SELECT 1 FROM order_items i
      WHERE i.product_id = p_id OR i.variant_id IN (
        SELECT v.id FROM product_variants v WHERE v.product_id = p_id
      )
    ) THEN
      UPDATE products SET status = 'archived', updated_at = now() WHERE id = p_id;
      RETURN 'archived';
    END IF;
  END IF;

  DELETE FROM products WHERE id = p_id;
  RETURN 'deleted';
END;
$$;

REVOKE EXECUTE ON FUNCTION public.save_store_product(uuid, jsonb, jsonb),
  public.remove_store_product(uuid), public.adjust_store_inventory(uuid, integer, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_store_product(uuid, jsonb, jsonb),
  public.remove_store_product(uuid), public.adjust_store_inventory(uuid, integer, text, text)
  TO service_role;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('product-images', 'product-images', true, 4194304, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
ON CONFLICT (id) DO NOTHING;

NOTIFY pgrst, 'reload schema';
COMMIT;

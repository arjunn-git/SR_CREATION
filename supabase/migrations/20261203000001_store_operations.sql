-- Shri Radha Creation. Durable catalog and order operations.
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS stock_committed boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS public.storefront_settings (
  id integer PRIMARY KEY CHECK (id = 1),
  content jsonb NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.storefront_settings ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.storefront_settings TO anon, authenticated;
CREATE POLICY "Public read storefront settings" ON public.storefront_settings FOR SELECT TO anon, authenticated USING (true);
GRANT ALL ON public.storefront_settings TO service_role;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('product-images', 'product-images', true, 4194304, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
ON CONFLICT (id) DO NOTHING;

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

    IF EXISTS (
      SELECT 1 FROM product_variants v JOIN order_items i ON i.variant_id = v.id JOIN orders o ON o.id = i.order_id
      WHERE v.product_id = p_id AND NOT (v.id = ANY(v_keep)) AND o.stock_committed AND o.status = 'pending_payment'
    ) THEN
      RAISE EXCEPTION 'A removed variant is reserved by an order awaiting payment.';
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

CREATE OR REPLACE FUNCTION public.create_store_order(p_order jsonb, p_items jsonb)
RETURNS uuid LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_order public.orders;
  v_item public.order_items;
  v_item_json jsonb;
  v_reserved jsonb;
  v_id uuid;
  v_price numeric;
BEGIN
  v_order := jsonb_populate_record(NULL::public.orders, p_order);
  IF v_order.customer_id IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'An order requires a customer and items.';
  END IF;
  INSERT INTO orders(order_number, customer_id, currency, subtotal, discount_amount, shipping_fee,
    total_amount, shipping_address, payment_provider, notes, stock_committed)
  VALUES (v_order.order_number, v_order.customer_id, v_order.currency, v_order.subtotal, v_order.discount_amount,
    v_order.shipping_fee, v_order.total_amount, v_order.shipping_address, v_order.payment_provider, v_order.notes, true)
  RETURNING id INTO v_id;

  FOR v_item_json IN SELECT value FROM jsonb_array_elements(p_items) ORDER BY value->>'variant_id' LOOP
    v_item := jsonb_populate_record(NULL::public.order_items, v_item_json);
    IF v_item.variant_id IS NULL THEN RAISE EXCEPTION 'Select an available product option.'; END IF;
    SELECT CASE WHEN v_order.currency = 'GBP' THEN p.price_gbp + coalesce(v.price_gbp_adjustment, 0)
      ELSE p.price_inr + coalesce(v.price_inr_adjustment, 0) END INTO v_price
    FROM products p JOIN product_variants v ON v.product_id = p.id
    WHERE p.id = v_item.product_id AND v.id = v_item.variant_id AND p.status = 'active'
      AND CASE WHEN v_order.currency = 'GBP' THEN p.available_in_gb ELSE p.available_in_in END
    FOR SHARE OF p;
    IF NOT FOUND OR v_price IS DISTINCT FROM v_item.unit_price THEN
      RAISE EXCEPTION 'The catalog changed. Review your cart and try again.';
    END IF;
    v_reserved := public.decrement_variant_inventory(v_item.variant_id, v_item.quantity, 'Order ' || v_order.order_number);
    IF NOT coalesce((v_reserved->>'success')::boolean, false) THEN
      RAISE EXCEPTION 'Stock changed for %. Review your cart and try again.', v_item.product_name;
    END IF;
    INSERT INTO order_items(order_id, product_id, variant_id, product_name, variant_name, sku, unit_price, quantity, total_price)
    VALUES(v_id, v_item.product_id, v_item.variant_id, v_item.product_name, v_item.variant_name, v_item.sku,
      v_item.unit_price, v_item.quantity, v_item.total_price);
  END LOOP;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_store_fulfillment(
  p_id uuid, p_status public.order_status, p_tracking text, p_carrier text, p_actor text
)
RETURNS public.orders LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_order public.orders;
  v_address jsonb;
  v_item record;
  v_previous integer;
BEGIN
  SELECT * INTO STRICT v_order FROM orders WHERE id = p_id FOR UPDATE;
  IF p_status IS DISTINCT FROM v_order.status THEN
    IF v_order.status IN ('cancelled', 'delivered', 'refunded', 'partially_refunded') THEN
      RAISE EXCEPTION 'This order has reached a final status.';
    END IF;
    IF p_status = 'cancelled' THEN
      IF v_order.payment_status IN ('succeeded', 'processing') OR v_order.status <> 'pending_payment' THEN
        RAISE EXCEPTION 'Only unpaid orders awaiting payment can be cancelled here.';
      END IF;
      IF v_order.stock_committed THEN
        FOR v_item IN SELECT variant_id, sum(quantity)::integer AS quantity FROM order_items
          WHERE order_id = p_id AND variant_id IS NOT NULL GROUP BY variant_id ORDER BY variant_id
        LOOP
          SELECT inventory_count INTO STRICT v_previous FROM product_variants WHERE id = v_item.variant_id FOR UPDATE;
          PERFORM public.adjust_store_inventory(v_item.variant_id, v_previous + v_item.quantity,
            'Cancelled order ' || v_order.order_number, p_actor);
        END LOOP;
      END IF;
    ELSIF v_order.payment_status <> 'succeeded' OR NOT (
      (v_order.status IN ('paid', 'processing') AND p_status IN ('awaiting_fulfillment', 'shipped'))
      OR (v_order.status = 'awaiting_fulfillment' AND p_status = 'shipped')
      OR (v_order.status = 'shipped' AND p_status = 'delivered')
    ) THEN
      RAISE EXCEPTION 'The requested fulfillment change is not available for this order.';
    END IF;
  END IF;
  v_address := v_order.shipping_address;
  IF p_tracking IS NOT NULL THEN
    v_address := v_address || jsonb_build_object('tracking_number', nullif(p_tracking, ''));
  END IF;
  IF p_carrier IS NOT NULL THEN
    v_address := v_address || jsonb_build_object('carrier_name', nullif(p_carrier, ''));
  END IF;
  UPDATE orders SET status = p_status, shipping_address = v_address,
    stock_committed = CASE WHEN p_status = 'cancelled' THEN false ELSE stock_committed END, updated_at = now()
    WHERE id = p_id RETURNING * INTO v_order;
  RETURN v_order;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.save_store_product(uuid, jsonb, jsonb),
  public.adjust_store_inventory(uuid, integer, text, text), public.create_store_order(jsonb, jsonb),
  public.update_store_fulfillment(uuid, public.order_status, text, text, text),
  public.decrement_variant_inventory(uuid, integer, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_store_product(uuid, jsonb, jsonb),
  public.adjust_store_inventory(uuid, integer, text, text), public.create_store_order(jsonb, jsonb),
  public.update_store_fulfillment(uuid, public.order_status, text, text, text),
  public.decrement_variant_inventory(uuid, integer, text) TO service_role;

CREATE OR REPLACE FUNCTION public.capture_store_payment(
  p_number text, p_gateway text, p_transaction text, p_provider text, p_amount numeric, p_currency text
)
RETURNS boolean LANGUAGE plpgsql SET search_path = public AS $$
DECLARE v_order public.orders;
BEGIN
  SELECT * INTO STRICT v_order FROM orders WHERE order_number = p_number FOR UPDATE;
  IF v_order.payment_provider IS DISTINCT FROM p_provider OR v_order.total_amount IS DISTINCT FROM p_amount
    OR v_order.currency IS DISTINCT FROM upper(p_currency)
    OR (v_order.notes::jsonb->>'gateway_id') IS DISTINCT FROM p_gateway THEN
    RAISE EXCEPTION 'Payment does not match this order.';
  END IF;
  IF v_order.payment_status = 'succeeded' AND v_order.payment_reference = p_transaction THEN RETURN false; END IF;
  IF v_order.payment_status IN ('succeeded', 'refunded') OR v_order.status IN ('cancelled', 'refunded', 'partially_refunded') THEN
    RAISE EXCEPTION 'Payment requires a manual reconciliation.';
  END IF;

  UPDATE orders SET payment_status = 'succeeded', status = 'processing',
    payment_reference = p_transaction, updated_at = now() WHERE id = v_order.id;
  RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.capture_store_payment(text, text, text, text, numeric, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.capture_store_payment(text, text, text, text, numeric, text) TO service_role;

-- Retain historic fixture records and order references while hiding unrelated demo items.
UPDATE public.products SET status = 'archived'
WHERE is_test_data AND sku LIKE 'UK-TEST-%';
UPDATE public.categories SET is_active = false
WHERE slug IN ('electronics','home-office','home-and-lifestyle','pet-accessories','home-accessories','car-accessories')
  AND NOT EXISTS (SELECT 1 FROM public.products WHERE category_id = categories.id AND status = 'active');

INSERT INTO public.categories (slug, name, description) VALUES
  ('college-uniforms', 'College Uniforms', 'Tailored college uniforms and blazers.'),
  ('school-uniforms', 'School Uniforms', 'School shirts, skirts and trousers.'),
  ('cord-sets', 'Co-ord Sets & Casuals', 'Co-ord sets and everyday outfits.'),
  ('jeans-bottomwear', 'Jeans & Bottomwear', 'Jeans and everyday bottomwear.'),
  ('lehengas', 'Lehengas', 'Lehengas for celebrations and festive occasions.'),
  ('party-wear', 'Party Wear', 'Party wear and occasion outfits.'),
  ('bandarwar-custom', 'Bandarwar & Custom', 'Handmade bandarwar and custom orders.')
ON CONFLICT (slug) DO NOTHING;

CREATE OR REPLACE FUNCTION public.is_admin_user()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.admin_users WHERE auth_user_id = auth.uid()
    AND is_active AND role IN ('admin', 'owner'));
$$;

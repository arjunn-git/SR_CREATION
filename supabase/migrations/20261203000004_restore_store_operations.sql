-- Restore admin orders, storefront settings and activity storage.
-- Apply after 20261203000003_restore_store_catalog.sql. Existing rows are retained.
BEGIN;

DO $$ BEGIN
  CREATE TYPE public.order_status AS ENUM (
    'pending_payment', 'paid', 'processing', 'awaiting_fulfillment',
    'shipped', 'delivered', 'cancelled', 'partially_refunded', 'refunded'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE public.payment_status AS ENUM ('pending', 'processing', 'succeeded', 'failed', 'refunded');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  customer_id UUID REFERENCES public.customer_profiles(id) ON DELETE SET NULL,
  status public.order_status DEFAULT 'pending_payment',
  payment_status public.payment_status DEFAULT 'pending',
  currency VARCHAR(3) NOT NULL CHECK (currency IN ('INR', 'GBP')),
  subtotal NUMERIC(12, 2) NOT NULL,
  discount_amount NUMERIC(12, 2) DEFAULT 0.00,
  shipping_fee NUMERIC(12, 2) DEFAULT 0.00,
  tax_amount NUMERIC(12, 2) DEFAULT 0.00,
  total_amount NUMERIC(12, 2) NOT NULL,
  shipping_address JSONB NOT NULL,
  billing_address JSONB,
  promo_code_id UUID,
  payment_provider VARCHAR(50),
  payment_reference TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
DROP POLICY IF EXISTS "Customers view own orders" ON public.orders;
CREATE POLICY "Customers view own orders"
  ON public.orders FOR SELECT TO authenticated
  USING (
    customer_id IN (
      SELECT id FROM public.customer_profiles WHERE auth_user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  variant_name TEXT,
  sku TEXT NOT NULL,
  unit_price NUMERIC(12, 2) NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  total_price NUMERIC(12, 2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.order_items TO authenticated;
GRANT ALL ON public.order_items TO service_role;
DROP POLICY IF EXISTS "Customers view own order items" ON public.order_items;
CREATE POLICY "Customers view own order items"
  ON public.order_items FOR SELECT TO authenticated
  USING (
    order_id IN (
      SELECT id FROM public.orders WHERE customer_id IN (
        SELECT id FROM public.customer_profiles WHERE auth_user_id = auth.uid()
      )
    )
  );

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS stock_committed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now(),
  ADD COLUMN IF NOT EXISTS payment_provider varchar(50),
  ADD COLUMN IF NOT EXISTS payment_reference text,
  ADD COLUMN IF NOT EXISTS notes text;

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON public.orders (customer_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items (order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON public.order_items (product_id);
CREATE INDEX IF NOT EXISTS idx_order_items_variant_id ON public.order_items (variant_id);

CREATE TABLE IF NOT EXISTS public.storefront_settings (
  id integer PRIMARY KEY CHECK (id = 1),
  content jsonb NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.storefront_settings ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.storefront_settings TO anon, authenticated;
DROP POLICY IF EXISTS "Public read storefront settings" ON public.storefront_settings;
CREATE POLICY "Public read storefront settings" ON public.storefront_settings FOR SELECT TO anon, authenticated USING (true);
GRANT ALL ON public.storefront_settings TO service_role;

CREATE TABLE IF NOT EXISTS public.activity_events (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  action TEXT NOT NULL,
  actor TEXT NOT NULL,
  auth_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  anonymous_session_id TEXT,
  market TEXT NOT NULL CHECK (market IN ('IN', 'GB')),
  currency TEXT NOT NULL CHECK (currency IN ('INR', 'GBP')),
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  details JSONB DEFAULT '{}'::jsonb,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.activity_events ENABLE ROW LEVEL SECURITY;

-- Telemetry indexing for high-frequency queries and filtering
CREATE INDEX IF NOT EXISTS idx_activity_events_created_at ON public.activity_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_events_type ON public.activity_events(type);
CREATE INDEX IF NOT EXISTS idx_activity_events_market ON public.activity_events(market);
CREATE INDEX IF NOT EXISTS idx_activity_events_session ON public.activity_events(anonymous_session_id);

CREATE TABLE IF NOT EXISTS public.active_sessions (
  session_id TEXT PRIMARY KEY,
  auth_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  market TEXT DEFAULT 'IN' CHECK (market IN ('IN', 'GB')),
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.active_sessions ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_active_sessions_last_active ON public.active_sessions(last_active_at DESC);

GRANT ALL ON public.activity_events, public.active_sessions TO service_role;

CREATE OR REPLACE FUNCTION public.decrement_variant_inventory(
  p_variant_id UUID,
  p_quantity INT,
  p_reason TEXT DEFAULT 'Order checkout reservation'
)
RETURNS JSONB AS $$
DECLARE
  v_current INT;
  v_new INT;
BEGIN
  IF p_quantity <= 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Quantity must be positive');
  END IF;

  SELECT inventory_count INTO v_current
  FROM public.product_variants
  WHERE id = p_variant_id
  FOR UPDATE;

  IF v_current IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Variant not found');
  END IF;

  IF v_current < p_quantity THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Insufficient stock',
      'available', v_current,
      'requested', p_quantity
    );
  END IF;

  v_new := v_current - p_quantity;

  UPDATE public.product_variants
  SET inventory_count = v_new
  WHERE id = p_variant_id;

  INSERT INTO public.inventory_movements (
    variant_id,
    change_amount,
    previous_count,
    new_count,
    reason,
    performed_by
  ) VALUES (
    p_variant_id,
    -p_quantity,
    v_current,
    v_new,
    p_reason,
    auth.jwt()->>'email'
  );

  RETURN jsonb_build_object(
    'success', true,
    'previous_count', v_current,
    'new_count', v_new
  );
END;
$$ LANGUAGE plpgsql SET search_path = public;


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

REVOKE EXECUTE ON FUNCTION public.create_store_order(jsonb, jsonb),
  public.update_store_fulfillment(uuid, public.order_status, text, text, text),
  public.decrement_variant_inventory(uuid, integer, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_store_order(jsonb, jsonb),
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

NOTIFY pgrst, 'reload schema';
COMMIT;

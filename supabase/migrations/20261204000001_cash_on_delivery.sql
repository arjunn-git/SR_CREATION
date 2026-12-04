BEGIN;

ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS cod_request_id uuid;
CREATE UNIQUE INDEX IF NOT EXISTS orders_cod_request_idx
  ON public.orders (customer_id, cod_request_id) WHERE cod_request_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.create_store_cod_order(p_order jsonb, p_items jsonb, p_request uuid)
RETURNS jsonb LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_customer uuid := (p_order->>'customer_id')::uuid;
  v_order public.orders;
BEGIN
  IF v_customer IS NULL OR p_request IS NULL OR p_order->>'currency' IS DISTINCT FROM 'INR'
    OR p_order->'shipping_address'->>'countryCode' IS DISTINCT FROM 'IN' THEN
    RAISE EXCEPTION 'Cash on delivery requires an Indian delivery address.';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(v_customer::text || ':' || p_request::text, 0));
  SELECT * INTO v_order FROM orders WHERE customer_id = v_customer AND cod_request_id = p_request;
  IF FOUND THEN
    RETURN jsonb_build_object('id', v_order.id, 'order_number', v_order.order_number,
      'total_amount', v_order.total_amount, 'created', false);
  END IF;
  v_order.id := public.create_store_order(p_order || '{"payment_provider":"cod"}'::jsonb, p_items);
  UPDATE orders SET status = 'processing', cod_request_id = p_request WHERE id = v_order.id
    RETURNING * INTO v_order;
  RETURN jsonb_build_object('id', v_order.id, 'order_number', v_order.order_number,
    'total_amount', v_order.total_amount, 'created', true);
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
      IF v_order.payment_status IN ('succeeded', 'processing') OR NOT (
        v_order.status = 'pending_payment' OR
        (v_order.payment_provider = 'cod' AND v_order.status IN ('processing', 'awaiting_fulfillment'))
      ) THEN
        RAISE EXCEPTION 'Only unpaid orders before shipment can be cancelled here.';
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
    ELSIF NOT coalesce((
      v_order.payment_status = 'succeeded'
      OR (v_order.payment_provider = 'cod' AND v_order.payment_status = 'pending'
        AND p_status IN ('awaiting_fulfillment', 'shipped'))
    ), false) OR NOT (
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

CREATE OR REPLACE FUNCTION public.complete_store_cod_order(p_id uuid, p_tracking text, p_carrier text, p_actor text)
RETURNS public.orders LANGUAGE plpgsql SET search_path = public AS $$
DECLARE v_order public.orders;
BEGIN
  SELECT * INTO STRICT v_order FROM orders WHERE id = p_id FOR UPDATE;
  IF v_order.payment_provider IS DISTINCT FROM 'cod' THEN
    RAISE EXCEPTION 'This order is not cash on delivery.';
  END IF;
  IF v_order.status = 'delivered' AND v_order.payment_status = 'succeeded' THEN RETURN v_order; END IF;
  IF v_order.status IS DISTINCT FROM 'shipped' OR v_order.payment_status IS DISTINCT FROM 'pending' THEN
    RAISE EXCEPTION 'Ship the order before confirming delivery and cash collection.';
  END IF;
  UPDATE orders SET payment_status = 'succeeded' WHERE id = p_id;
  RETURN public.update_store_fulfillment(p_id, 'delivered', p_tracking, p_carrier, p_actor);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.create_store_cod_order(jsonb, jsonb, uuid),
  public.complete_store_cod_order(uuid, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_store_cod_order(jsonb, jsonb, uuid),
  public.complete_store_cod_order(uuid, text, text, text) TO service_role;

NOTIFY pgrst, 'reload schema';
COMMIT;

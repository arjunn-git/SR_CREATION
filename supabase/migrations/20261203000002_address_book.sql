CREATE OR REPLACE FUNCTION public.change_store_address(
  p_customer uuid, p_id uuid, p_address jsonb, p_delete boolean DEFAULT false
)
RETURNS uuid LANGUAGE plpgsql SET search_path = public AS $$
DECLARE v_id uuid; v_input public.addresses; v_default uuid;
BEGIN
  PERFORM id FROM customer_profiles WHERE id = p_customer FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Customer profile not found.' USING ERRCODE = 'P0002'; END IF;

  IF p_delete THEN
    DELETE FROM addresses WHERE id = p_id AND customer_id = p_customer RETURNING id INTO v_id;
  ELSE
    v_input := jsonb_populate_record(NULL::public.addresses, p_address);
    IF p_id IS NULL THEN
      INSERT INTO addresses (customer_id, label, recipient_name, phone, line1, line2, city, state_or_province,
        postal_code, country_code, is_default)
      VALUES (p_customer, v_input.label, v_input.recipient_name, v_input.phone, v_input.line1, v_input.line2,
        v_input.city, v_input.state_or_province, v_input.postal_code, v_input.country_code, false)
      RETURNING id INTO v_id;
    ELSE
      UPDATE addresses SET label = v_input.label, recipient_name = v_input.recipient_name, phone = v_input.phone,
        line1 = v_input.line1, line2 = v_input.line2, city = v_input.city, state_or_province = v_input.state_or_province,
        postal_code = v_input.postal_code, country_code = v_input.country_code, updated_at = now()
      WHERE id = p_id AND customer_id = p_customer RETURNING id INTO v_id;
    END IF;
    IF v_input.is_default THEN v_default := v_id; END IF;
  END IF;
  IF v_id IS NULL THEN RAISE EXCEPTION 'Address not found.' USING ERRCODE = 'P0002'; END IF;

  IF v_default IS NULL THEN
    SELECT id INTO v_default FROM addresses WHERE customer_id = p_customer
      ORDER BY is_default DESC NULLS LAST, updated_at DESC NULLS LAST, created_at DESC, id LIMIT 1;
  END IF;
  IF v_default IS NOT NULL THEN
    UPDATE addresses SET is_default = (id = v_default)
      WHERE customer_id = p_customer AND is_default IS DISTINCT FROM (id = v_default);
  END IF;
  RETURN v_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.change_store_address(uuid, uuid, jsonb, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.change_store_address(uuid, uuid, jsonb, boolean) TO service_role;

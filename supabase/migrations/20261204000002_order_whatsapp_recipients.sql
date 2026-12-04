BEGIN;

CREATE TABLE IF NOT EXISTS public.order_whatsapp_recipients (
  phone_number text PRIMARY KEY CHECK (phone_number ~ '^[1-9][0-9]{7,14}$')
);

ALTER TABLE public.order_whatsapp_recipients ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.order_whatsapp_recipients FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON TABLE public.order_whatsapp_recipients TO service_role;

NOTIFY pgrst, 'reload schema';
COMMIT;

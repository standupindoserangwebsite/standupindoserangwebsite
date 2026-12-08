GRANT SELECT (
  ticket_payment_mode
) ON TABLE public.events TO service_role;

GRANT UPDATE (
  ticket_payment_mode
) ON TABLE public.events TO service_role;

NOTIFY pgrst, 'reload schema';

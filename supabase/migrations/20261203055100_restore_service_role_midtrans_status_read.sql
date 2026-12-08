GRANT SELECT (
  payment_method_snapshot
) ON TABLE public.ticket_orders TO service_role;

NOTIFY pgrst, 'reload schema';

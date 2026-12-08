GRANT SELECT (
  access_code_id
) ON TABLE public.ticket_orders TO service_role;

GRANT SELECT (
  access_code_ciphertext
) ON TABLE public.ticket_access_codes TO service_role;

GRANT SELECT (
  time,
  venue,
  location
) ON TABLE public.events TO service_role;

NOTIFY pgrst, 'reload schema';

GRANT SELECT (
  poster,
  event_rules
) ON TABLE public.events TO service_role;

GRANT SELECT (
  unit_price,
  created_at
) ON TABLE public.ticket_orders TO service_role;

GRANT SELECT (
  event_id,
  closes_at
) ON TABLE public.event_checkin_settings TO service_role;

GRANT SELECT (
  id,
  access_code_id,
  session_token_hash,
  idle_expires_at,
  revoked_at
) ON TABLE public.ticket_access_sessions TO service_role;

GRANT UPDATE (
  last_seen_at,
  idle_expires_at
) ON TABLE public.ticket_access_sessions TO service_role;

GRANT SELECT (
  id,
  event_id,
  ticket_order_id,
  sequence_no,
  status,
  checked_in_at,
  qr_token_ciphertext
) ON TABLE public.ticket_instances TO service_role;

GRANT UPDATE (
  status,
  updated_at
) ON TABLE public.ticket_instances TO service_role;

NOTIFY pgrst, 'reload schema';

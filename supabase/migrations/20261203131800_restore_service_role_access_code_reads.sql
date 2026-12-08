GRANT SELECT (
  order_type
) ON TABLE public.ticket_orders TO service_role;

GRANT SELECT (
  id,
  event_id,
  whatsapp_normalized,
  access_code_hash,
  whatsapp_code_hash,
  access_code_ciphertext,
  status,
  revoke_reason,
  last_sent_at,
  send_count
) ON TABLE public.ticket_access_codes TO service_role;

NOTIFY pgrst, 'reload schema';

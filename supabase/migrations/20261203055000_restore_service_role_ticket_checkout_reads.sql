GRANT SELECT (
  id,
  published,
  status,
  slug
) ON TABLE public.events TO service_role;

GRANT SELECT (
  id,
  event_id,
  name,
  description,
  price,
  quota,
  qr_per_purchase,
  ticket_url,
  available_public,
  available_ots,
  ots_price,
  sort_order,
  status
) ON TABLE public.event_tickets TO service_role;

GRANT SELECT (
  id,
  order_number,
  event_id,
  ticket_id,
  full_name,
  email,
  whatsapp,
  ticket_category,
  quantity,
  total_price,
  status,
  expires_at,
  payment_channel,
  payment_mode_snapshot
) ON TABLE public.ticket_orders TO service_role;

NOTIFY pgrst, 'reload schema';

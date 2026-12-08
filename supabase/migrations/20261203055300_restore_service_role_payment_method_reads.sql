GRANT SELECT (
  id,
  event_id,
  recipient_name,
  qris_recipient_name,
  bank_name,
  account_number,
  qris_storage_path,
  note,
  is_active,
  is_default,
  created_at,
  updated_at
) ON TABLE public.event_payment_methods TO service_role;

NOTIFY pgrst, 'reload schema';

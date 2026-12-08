GRANT SELECT (
  id,
  recipient_name,
  qris_recipient_name,
  bank_name,
  account_number,
  qris_storage_path,
  note
) ON TABLE public.event_payment_methods TO anon, authenticated;

NOTIFY pgrst, 'reload schema';

GRANT SELECT (
  id,
  user_id,
  full_name,
  stage_name,
  photo,
  status,
  instagram_url,
  whatsapp
) ON TABLE public.komika TO service_role;

GRANT UPDATE (user_id)
  ON TABLE public.komika
  TO service_role;

GRANT SELECT (
  id,
  open_mic_id,
  komika_id,
  full_name,
  stage_name,
  instagram,
  whatsapp,
  status,
  attendance_status
) ON TABLE public.open_mic_registrations TO service_role;

GRANT UPDATE (komika_id)
  ON TABLE public.open_mic_registrations
  TO service_role;

NOTIFY pgrst, 'reload schema';

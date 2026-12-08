GRANT SELECT (
  id,
  title,
  date,
  status
) ON TABLE public.events TO service_role;

NOTIFY pgrst, 'reload schema';

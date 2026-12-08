GRANT SELECT (
  id,
  user_id,
  role,
  event_id,
  scope_all,
  granted_by
) ON TABLE public.admin_event_scopes TO service_role;

GRANT INSERT (
  user_id,
  role,
  event_id,
  scope_all,
  granted_by
) ON TABLE public.admin_event_scopes TO service_role;

NOTIFY pgrst, 'reload schema';

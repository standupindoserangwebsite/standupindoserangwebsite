GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.community_applications,
  public.evaluator_assignments,
  public.event_participants,
  public.member_open_mic_history_submissions
TO authenticated;

GRANT INSERT, UPDATE, DELETE ON TABLE
  public.komika,
  public.open_mic_registrations
TO authenticated;

GRANT SELECT (
  id,
  full_name,
  stage_name,
  slug,
  photo,
  photo_card,
  bio,
  instagram_url,
  tiktok_url,
  youtube_url,
  specialties,
  joined_at,
  featured_order,
  status,
  published,
  created_at,
  updated_at,
  karya_url
) ON TABLE public.komika TO authenticated;

GRANT SELECT (
  id,
  registration_id,
  open_mic_id,
  komika_id,
  stage_name,
  community,
  instagram,
  status,
  attendance_status,
  created_at,
  updated_at
) ON TABLE public.open_mic_registrations TO authenticated;

GRANT INSERT, UPDATE, DELETE ON TABLE
  public.events,
  public.open_mics,
  public.event_tickets,
  public.event_partnerships,
  public.partners
TO authenticated;

GRANT UPDATE ON TABLE public.site_settings TO authenticated;
GRANT SELECT, DELETE ON TABLE public.ticket_orders TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_list_komika(
  p_offset integer DEFAULT 0,
  p_limit integer DEFAULT 500
)
RETURNS SETOF public.komika
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_offset integer := GREATEST(COALESCE(p_offset, 0), 0);
  v_limit integer := LEAST(GREATEST(COALESCE(p_limit, 500), 1), 500);
BEGIN
  IF NOT (
    public.jwt_has_role('admin')
    OR public.jwt_has_role('open_mic_admin')
  ) THEN
    RAISE EXCEPTION 'Insufficient role to read Komika records'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT k.*
  FROM public.komika AS k
  ORDER BY k.featured_order NULLS LAST, k.stage_name, k.id
  LIMIT v_limit
  OFFSET v_offset;
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_list_open_mic_registrations(
  p_offset integer DEFAULT 0,
  p_limit integer DEFAULT 500
)
RETURNS SETOF public.open_mic_registrations
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_offset integer := GREATEST(COALESCE(p_offset, 0), 0);
  v_limit integer := LEAST(GREATEST(COALESCE(p_limit, 500), 1), 500);
BEGIN
  IF NOT (
    public.jwt_has_role('admin')
    OR public.jwt_has_role('open_mic_admin')
  ) THEN
    RAISE EXCEPTION 'Insufficient role to read Open Mic registrations'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT r.*
  FROM public.open_mic_registrations AS r
  ORDER BY r.created_at DESC, r.id
  LIMIT v_limit
  OFFSET v_offset;
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_list_komika(integer, integer) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_list_open_mic_registrations(integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_komika(integer, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_open_mic_registrations(integer, integer) TO authenticated;

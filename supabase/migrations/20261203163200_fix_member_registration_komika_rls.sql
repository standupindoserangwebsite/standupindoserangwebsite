CREATE OR REPLACE FUNCTION public.member_owns_komika(p_komika_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.komika AS k
    WHERE k.id = p_komika_id
      AND auth.uid() IS NOT NULL
      AND (k.user_id = auth.uid() OR k.id = auth.uid())
  );
$function$;

REVOKE ALL ON FUNCTION public.member_owns_komika(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.member_owns_komika(uuid) TO authenticated;

DROP POLICY IF EXISTS "member_read_own_open_mic_registrations"
  ON public.open_mic_registrations;
CREATE POLICY "member_read_own_open_mic_registrations"
  ON public.open_mic_registrations
  FOR SELECT TO authenticated
  USING (public.member_owns_komika(komika_id));

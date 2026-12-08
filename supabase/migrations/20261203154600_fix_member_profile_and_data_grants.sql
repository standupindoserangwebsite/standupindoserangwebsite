CREATE OR REPLACE FUNCTION public.get_member_komika_profile()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT to_jsonb(k)
  FROM public.komika AS k
  WHERE auth.uid() IS NOT NULL
    AND (k.user_id = auth.uid() OR k.id = auth.uid())
  ORDER BY (k.user_id = auth.uid()) DESC
  LIMIT 1;
$function$;

REVOKE ALL ON FUNCTION public.get_member_komika_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_member_komika_profile() TO authenticated;

DROP POLICY IF EXISTS "member_read_own_profile" ON public.komika;
CREATE POLICY "member_read_own_profile" ON public.komika
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR id = auth.uid());

DROP POLICY IF EXISTS "member_update_own_profile" ON public.komika;
CREATE POLICY "member_update_own_profile" ON public.komika
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR id = auth.uid())
  WITH CHECK (user_id = auth.uid() OR id = auth.uid());

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.materials,
  public.material_nodes,
  public.material_setlists,
  public.material_setlist_items,
  public.member_notification_reads,
  public.evaluations
TO authenticated;

DROP POLICY IF EXISTS "member_read_own_open_mic_registrations" ON public.open_mic_registrations;
CREATE POLICY "member_read_own_open_mic_registrations" ON public.open_mic_registrations
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.komika AS k
      WHERE k.id = open_mic_registrations.komika_id
        AND (k.user_id = auth.uid() OR k.id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "member_read_relevant_evaluator_assignments" ON public.evaluator_assignments;
CREATE POLICY "member_read_relevant_evaluator_assignments" ON public.evaluator_assignments
  FOR SELECT TO authenticated
  USING (
    status = 'active'
    AND (
      (
        open_mic_id IS NULL
        AND EXISTS (
          SELECT 1
          FROM public.open_mic_registrations AS r
          JOIN public.komika AS member ON member.id = r.komika_id
          WHERE (member.user_id = auth.uid() OR member.id = auth.uid())
            AND r.status = 'confirmed'
            AND r.attendance_status = 'attended'
        )
      )
      OR EXISTS (
        SELECT 1
        FROM public.open_mic_registrations AS r
        JOIN public.komika AS member ON member.id = r.komika_id
        WHERE (member.user_id = auth.uid() OR member.id = auth.uid())
          AND r.open_mic_id = evaluator_assignments.open_mic_id
          AND r.status = 'confirmed'
          AND r.attendance_status = 'attended'
      )
    )
  );

CREATE OR REPLACE FUNCTION public.get_member_evaluator_profiles(p_evaluator_user_ids uuid[])
RETURNS TABLE (
  evaluator_user_id uuid,
  stage_name text,
  full_name text,
  whatsapp text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT k.user_id, k.stage_name, k.full_name, k.whatsapp
  FROM public.komika AS k
  WHERE auth.uid() IS NOT NULL
    AND k.user_id = ANY(COALESCE(p_evaluator_user_ids, ARRAY[]::uuid[]))
    AND (
      EXISTS (
        SELECT 1
        FROM public.evaluations AS e
        JOIN public.open_mic_registrations AS r ON r.id = e.performer_registration_id
        JOIN public.komika AS member ON member.id = r.komika_id
        WHERE e.evaluator_user_id = k.user_id
          AND (member.user_id = auth.uid() OR member.id = auth.uid())
      )
      OR EXISTS (
        SELECT 1
        FROM public.evaluator_assignments AS ea
        WHERE ea.evaluator_user_id = k.user_id
          AND ea.status = 'active'
          AND (
            ea.open_mic_id IS NULL
            AND EXISTS (
              SELECT 1
              FROM public.open_mic_registrations AS r
              JOIN public.komika AS member ON member.id = r.komika_id
              WHERE (member.user_id = auth.uid() OR member.id = auth.uid())
                AND r.status = 'confirmed'
                AND r.attendance_status = 'attended'
            )
            OR EXISTS (
              SELECT 1
              FROM public.open_mic_registrations AS r
              JOIN public.komika AS member ON member.id = r.komika_id
              WHERE (member.user_id = auth.uid() OR member.id = auth.uid())
                AND r.open_mic_id = ea.open_mic_id
                AND r.status = 'confirmed'
                AND r.attendance_status = 'attended'
            )
          )
      )
    );
$function$;

REVOKE ALL ON FUNCTION public.get_member_evaluator_profiles(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_member_evaluator_profiles(uuid[]) TO authenticated;

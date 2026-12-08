DROP POLICY IF EXISTS "member_read_own_evaluations" ON public.evaluations;
CREATE POLICY "member_read_own_evaluations" ON public.evaluations
  FOR SELECT TO authenticated
  USING (
    public.member_owns_komika(performer_komika_id)
    OR EXISTS (
      SELECT 1
      FROM public.open_mic_registrations r
      WHERE r.id = evaluations.performer_registration_id
        AND public.member_owns_komika(r.komika_id)
    )
    OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

DROP POLICY IF EXISTS "member_read_own_event_participants" ON public.event_participants;
CREATE POLICY "member_read_own_event_participants" ON public.event_participants
  FOR SELECT TO authenticated
  USING (public.member_owns_komika(komika_id));

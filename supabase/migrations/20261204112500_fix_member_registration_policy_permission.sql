DROP POLICY IF EXISTS "member_insert_own_open_mic_registration"
  ON public.open_mic_registrations;
CREATE POLICY "member_insert_own_open_mic_registration"
  ON public.open_mic_registrations
  FOR INSERT TO authenticated
  WITH CHECK (
    status = 'pending'
    AND public.member_owns_komika(komika_id)
  );

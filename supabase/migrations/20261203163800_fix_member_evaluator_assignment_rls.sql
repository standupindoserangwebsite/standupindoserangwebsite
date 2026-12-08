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
          WHERE public.member_owns_komika(r.komika_id)
            AND r.status = 'confirmed'
            AND r.attendance_status = 'attended'
        )
      )
      OR EXISTS (
        SELECT 1
        FROM public.open_mic_registrations AS r
        WHERE public.member_owns_komika(r.komika_id)
          AND r.open_mic_id = evaluator_assignments.open_mic_id
          AND r.status = 'confirmed'
          AND r.attendance_status = 'attended'
      )
    )
  );

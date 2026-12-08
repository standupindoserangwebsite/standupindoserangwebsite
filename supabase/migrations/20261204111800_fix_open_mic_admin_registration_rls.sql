CREATE OR REPLACE FUNCTION public.current_user_has_app_role(required_role text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM auth.users AS account
      WHERE account.id = auth.uid()
        AND (
          lower(trim(COALESCE(account.raw_app_meta_data ->> 'role', ''))) = lower(trim(required_role))
          OR EXISTS (
            SELECT 1
            FROM jsonb_array_elements_text(
              CASE
                WHEN jsonb_typeof(account.raw_app_meta_data -> 'roles') = 'array'
                  THEN account.raw_app_meta_data -> 'roles'
                ELSE '[]'::jsonb
              END
            ) AS account_role(role_name)
            WHERE lower(trim(account_role.role_name)) = lower(trim(required_role))
          )
          OR EXISTS (
            SELECT 1
            FROM jsonb_array_elements_text(
              CASE
                WHEN jsonb_typeof(account.raw_app_meta_data -> 'user_roles') = 'array'
                  THEN account.raw_app_meta_data -> 'user_roles'
                ELSE '[]'::jsonb
              END
            ) AS account_role(role_name)
            WHERE lower(trim(account_role.role_name)) = lower(trim(required_role))
          )
        )
    );
$function$;

REVOKE ALL ON FUNCTION public.current_user_has_app_role(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_has_app_role(text) TO authenticated;

DROP POLICY IF EXISTS "operational_admin_insert_registrations"
  ON public.open_mic_registrations;
CREATE POLICY "operational_admin_insert_registrations"
  ON public.open_mic_registrations
  FOR INSERT TO authenticated
  WITH CHECK (
    public.current_user_has_app_role('admin')
    OR public.current_user_has_app_role('open_mic_admin')
  );

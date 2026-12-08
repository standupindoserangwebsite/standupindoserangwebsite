CREATE OR REPLACE FUNCTION public.invoke_automated_public_event_push()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, net, vault
AS $$
DECLARE
  project_url text;
  service_role_key text;
  push_webhook_secret text;
BEGIN
  SELECT decrypted_secret INTO project_url
  FROM vault.decrypted_secrets
  WHERE name = 'event_open_mic_push_project_url'
  LIMIT 1;

  SELECT decrypted_secret INTO service_role_key
  FROM vault.decrypted_secrets
  WHERE name = 'event_open_mic_push_service_role_key'
  LIMIT 1;

  SELECT decrypted_secret INTO push_webhook_secret
  FROM vault.decrypted_secrets
  WHERE name = 'event_open_mic_push_webhook_secret'
  LIMIT 1;

  IF COALESCE(project_url, '') = ''
    OR COALESCE(service_role_key, '') = ''
    OR COALESCE(push_webhook_secret, '') = '' THEN
    RAISE WARNING 'Event/Open Mic push cron awaits its project URL and push credentials in Supabase Vault.';
    RETURN;
  END IF;

  PERFORM net.http_post(
    url := rtrim(project_url, '/') || '/functions/v1/automate-public-event-push',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || push_webhook_secret,
      'apikey', service_role_key
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 10000
  );
END;
$$;

REVOKE ALL ON FUNCTION public.invoke_automated_public_event_push() FROM PUBLIC, anon, authenticated;

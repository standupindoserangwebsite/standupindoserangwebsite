GRANT SELECT ON TABLE
  public.admin_event_scopes,
  public.events,
  public.event_tickets,
  public.event_payment_methods,
  public.event_payment_method_assignments,
  public.event_checkin_settings,
  public.event_gates,
  public.event_gate_ticket_categories,
  public.ticket_orders,
  public.ticket_access_codes,
  public.ticket_access_sessions,
  public.ticket_instances,
  public.ticket_maintenance_logs,
  public.ticket_maintenance_sends,
  public.ticket_email_logs,
  public.ticket_midtrans_transactions
TO service_role;

GRANT UPDATE (ticket_payment_mode) ON TABLE public.events TO service_role;
GRANT UPDATE (is_active, updated_at) ON TABLE public.event_payment_method_assignments TO service_role;
GRANT UPDATE (status, updated_at) ON TABLE public.ticket_orders, public.ticket_instances TO service_role;
GRANT UPDATE (last_seen_at, idle_expires_at) ON TABLE public.ticket_access_sessions TO service_role;
GRANT DELETE ON TABLE public.ticket_orders, public.event_payment_methods TO service_role;

NOTIFY pgrst, 'reload schema';

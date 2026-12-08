REVOKE UPDATE (status, updated_at) ON TABLE public.ticket_orders FROM authenticated;

NOTIFY pgrst, 'reload schema';

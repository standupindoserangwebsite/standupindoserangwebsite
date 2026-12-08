GRANT UPDATE (status, updated_at) ON TABLE public.ticket_orders TO authenticated;

NOTIFY pgrst, 'reload schema';

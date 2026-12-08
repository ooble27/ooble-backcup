-- Desk OTC : Oli cherche toutes les 2 minutes la transaction des USDC envoyés (demandes « sending »),
-- et le back-office suit les demandes en direct.
select cron.schedule(
  'otc-scan',
  '*/2 * * * *',
  $$select net.http_post(
      url := 'https://uukxacjjviiktmbikdwp.supabase.co/functions/v1/otc-desk',
      headers := public.cron_headers(),
      body := '{"action":"scan"}'::jsonb
    );$$
);

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'otc_requests') then
    alter publication supabase_realtime add table public.otc_requests;
  end if;
end $$;

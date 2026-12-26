-- Fonctions internes : appelées seulement par d'autres fonctions du serveur, jamais par l'app.
revoke execute on function public.team_on_call() from public, anon, authenticated;
revoke execute on function public.accounting_month_closed(timestamptz) from public, anon, authenticated;

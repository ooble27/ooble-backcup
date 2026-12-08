-- Profil unique de l'équipe : Ooble est gérée par une seule personne.
-- Les clients voient toujours ce nom (messagerie, courriels), jamais un prénom.
-- Chaque accès garde son propre compte : le journal interne sait qui a agi.

alter table public.oli_settings
  add column if not exists team_name text not null default 'Équipe Ooble',
  add column if not exists team_avatar text not null default 'cercle';

-- Les accès au profil, avec la dernière connexion (réservé aux administrateurs).
create or replace function public.team_profile_accesses()
returns table (user_id uuid, email text, full_name text, roles text[], last_sign_in_at timestamptz, created_at timestamptz)
language sql
stable
security definer
set search_path = public, auth
as $$
  select ur.user_id,
         coalesce(p.email, u.email)::text,
         p.full_name::text,
         array_agg(ur.role::text order by ur.role::text),
         u.last_sign_in_at,
         u.created_at
  from public.user_roles ur
  left join public.profiles p on p.id = ur.user_id
  left join auth.users u on u.id = ur.user_id
  where public.has_role(auth.uid(), 'admin')
  group by ur.user_id, p.email, u.email, p.full_name, u.last_sign_in_at, u.created_at
  order by u.last_sign_in_at desc nulls last;
$$;

revoke all on function public.team_profile_accesses() from public, anon;
grant execute on function public.team_profile_accesses() to authenticated;

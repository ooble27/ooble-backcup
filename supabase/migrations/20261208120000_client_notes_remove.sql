-- Notes des fiches clients : un administrateur peut retirer une note (bouton « Supprimer »).
-- La note disparaît du back-office mais reste conservée en base, avec qui l'a retirée et quand.

alter table public.client_notes
  add column if not exists removed_at timestamptz,
  add column if not exists removed_by uuid references auth.users (id);

create policy client_notes_admin_remove on public.client_notes for update to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin') and removed_by = auth.uid());

-- Seul le retrait peut changer : le texte, le client, l'auteur et la date restent intacts
-- (sauf pour les fonctions serveur, ex. la remise à zéro avant le lancement qui change l'auteur).
create or replace function public.client_notes_protect()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if public.is_trusted_writer() then
    return new;
  end if;
  new.id := old.id;
  new.client_id := old.client_id;
  new.body := old.body;
  new.author_id := old.author_id;
  new.author_name := old.author_name;
  new.created_at := old.created_at;
  -- Une note retirée ne revient pas.
  if old.removed_at is not null then
    new.removed_at := old.removed_at;
    new.removed_by := old.removed_by;
  end if;
  return new;
end;
$$;

create trigger trg_client_notes_protect before update on public.client_notes
  for each row execute function public.client_notes_protect();

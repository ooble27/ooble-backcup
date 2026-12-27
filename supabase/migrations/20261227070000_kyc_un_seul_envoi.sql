-- Un client ne peut pas envoyer un nouveau dossier tant que le précédent est en cours
-- d'examen ou approuvé. Seul un refus (ou un dossier masqué) permet de recommencer.
create or replace function public.kyc_one_open_submission()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
begin
  if auth.uid() is null or auth.uid() is distinct from new.user_id or public.is_trusted_writer() then
    return new;
  end if;
  if exists (
    select 1 from public.kyc_verifications k
     where k.user_id = new.user_id and k.hidden_at is null and k.status in ('pending', 'approved')
  ) then
    raise exception 'Votre vérification d''identité est déjà en cours d''examen ou approuvée.' using errcode = '42501';
  end if;
  return new;
end;
$function$;

create or replace trigger trg_kyc_one_open_submission
  before insert on public.kyc_verifications
  for each row execute function public.kyc_one_open_submission();

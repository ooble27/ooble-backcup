-- Anciens dossiers KYC refusés : masqués (jamais effacés, conservés au registre),
-- et les clients repartent à « non commencé » pour refaire leur vérification.
alter table public.kyc_verifications add column if not exists hidden_at timestamptz;

update public.kyc_verifications set hidden_at = now()
 where status = 'rejected' and hidden_at is null;

update public.profiles p set kyc_status = 'not_started'
 where p.kyc_status = 'rejected'
   and not exists (select 1 from public.kyc_verifications k where k.user_id = p.id and k.hidden_at is null);

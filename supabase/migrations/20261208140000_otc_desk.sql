-- Desk OTC (achat, à partir de 10 000 $) payé par virement bancaire.
-- Parcours : demande du client → validation par l'équipe (coordonnées bancaires envoyées) →
-- virement reçu (1 à 3 jours ; taux = cours du marché à la réception + marge OTC) →
-- USDC envoyés à la main → Oli retrouve le hash de la transaction → commande au registre.
-- Toutes les écritures passent par la fonction serveur otc-desk (clé service) ; l'app ne fait que lire.

-- Marge du desk OTC, en pourcentage (réglable dans Réglages › Taux et marge).
alter table public.app_settings add column if not exists otc_margin_pct numeric not null default 1.2
  check (otc_margin_pct >= 0 and otc_margin_pct < 20);

-- Coordonnées bancaires d'Ooble, saisies dans Réglages › Coordonnées bancaires (jamais dans le code).
create table if not exists public.bank_accounts (
  id int primary key default 1 check (id = 1),
  beneficiary text not null default '',
  beneficiary_address text not null default '',
  bank_name text not null default '',
  bank_address text not null default '',
  bank_phone text not null default '',
  institution text not null default '',
  transit text not null default '',
  account text not null default '',
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id)
);
insert into public.bank_accounts (id) values (1) on conflict (id) do nothing;
alter table public.bank_accounts enable row level security;
create policy bank_accounts_staff_read on public.bank_accounts for select to authenticated
  using (public.is_staff(auth.uid()));
create policy bank_accounts_admin_update on public.bank_accounts for update to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
grant select, update on public.bank_accounts to authenticated;
grant select, insert, update on public.bank_accounts to service_role;

-- Demandes OTC.
create table if not exists public.otc_requests (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  user_id uuid not null references public.profiles (id),
  side text not null default 'buy' check (side = 'buy'),
  asset text not null default 'usdc' check (asset = 'usdc'),
  network text not null check (network in ('bep20', 'polygon', 'avalanche', 'spl')),
  wallet_address text not null,
  cad_amount numeric not null check (cad_amount >= 10000),
  usage text,
  funds_source text,
  note text,
  status text not null default 'submitted'
    check (status in ('submitted', 'approved', 'client_paid', 'received', 'sending', 'completed', 'refused', 'cancelled')),
  approved_at timestamptz,
  approved_by uuid references auth.users (id),
  client_paid_at timestamptz,
  received_at timestamptz,
  received_by uuid references auth.users (id),
  received_cad numeric check (received_cad > 0),
  market_rate numeric,
  margin_pct numeric,
  rate numeric,
  usdc_amount numeric check (usdc_amount > 0),
  sent_at timestamptz,
  sent_by uuid references auth.users (id),
  tx_hash text,
  tx_found_by text check (tx_found_by in ('oli', 'staff')),
  completed_at timestamptz,
  closed_reason text,
  order_id uuid references public.orders (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists otc_requests_user_idx on public.otc_requests (user_id, created_at desc);
create index if not exists otc_requests_status_idx on public.otc_requests (status, created_at desc);

alter table public.otc_requests enable row level security;
create policy otc_requests_client_read on public.otc_requests for select to authenticated
  using (user_id = auth.uid());
create policy otc_requests_staff_read on public.otc_requests for select to authenticated
  using (public.has_any_role(auth.uid(), array['admin', 'operator', 'compliance', 'accounting']::public.app_role[]));
grant select on public.otc_requests to authenticated;
grant select, insert, update on public.otc_requests to service_role;

create or replace trigger otc_requests_touch before update on public.otc_requests
  for each row execute function public.touch_updated_at();

-- Oli : dernier bloc lu en cherchant l'envoi des USDC (réseaux EVM).
alter table public.otc_requests add column if not exists scan_cursor bigint;

-- La marge OTC est affichée dans l'app (lecture colonne par colonne sur app_settings).
grant select (otc_margin_pct) on public.app_settings to anon, authenticated;

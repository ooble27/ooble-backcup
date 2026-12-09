-- Desk OTC : la vente d'USDC (le client envoie ses USDC, Ooble le paie par virement bancaire).
--
-- La colonne « side » d'origine n'acceptait que l'achat : elle est renommée (elle garde sa valeur « buy »
-- par défaut et ne sert plus) et une nouvelle colonne « side » accepte l'achat et la vente.
alter table public.otc_requests rename column side to side_initial;
alter table public.otc_requests add column if not exists side text not null default 'buy' check (side in ('buy', 'sell'));

-- Vente : montant d'USDC annoncé, adresse de dépôt d'Ooble donnée à la validation, compte du client
-- à payer (à son nom, preuve jointe), hash collé par le client, référence du virement envoyé.
alter table public.otc_requests
  add column if not exists usdc_requested numeric check (usdc_requested > 0),
  add column if not exists deposit_address text,
  add column if not exists payout_holder text,
  add column if not exists payout_institution text check (payout_institution ~ '^[0-9]{3}$'),
  add column if not exists payout_transit text check (payout_transit ~ '^[0-9]{5}$'),
  add column if not exists payout_account text check (payout_account ~ '^[0-9]{5,12}$'),
  add column if not exists proof_path text,
  add column if not exists client_tx_hash text,
  add column if not exists usdc_found numeric,
  add column if not exists payout_ref text;

-- Marge de la vente OTC : retirée du cours du marché quand les USDC sont reçus.
alter table public.app_settings add column if not exists otc_sell_margin_pct numeric not null default 1.2
  check (otc_sell_margin_pct >= 0 and otc_sell_margin_pct < 20);
grant select (otc_sell_margin_pct) on public.app_settings to anon, authenticated;

-- Preuves de compte bancaire (spécimen de chèque ou relevé) : dossier privé, lu par le desk
-- au moyen d'un lien signé que donne la fonction otc-desk.
insert into storage.buckets (id, name, public, file_size_limit)
values ('otc', 'otc', false, 5242880)
on conflict (id) do nothing;

-- Studio des courriels : style et textes des courriels du desk OTC (Réglages › Courriels).
-- Les tables mail_designs et mail_texts n'acceptent que les dix courriels d'origine : les courriels
-- OTC (préfixe « otc- ») ont leurs deux tables jumelles, lues de la même façon par send-email.
create table if not exists public.otc_mail_designs (
  kind text primary key check (kind like 'otc-%'),
  style text check (style in ('sobre', 'recu', 'lettre')),
  updated_at timestamptz not null default now(),
  updated_by uuid
);
create table if not exists public.otc_mail_texts (
  kind text not null check (kind like 'otc-%'),
  lang text not null check (lang in ('fr', 'en')),
  subject text check (char_length(subject) <= 160),
  heading text check (char_length(heading) <= 160),
  lead text check (char_length(lead) <= 1200),
  button text check (char_length(button) <= 40),
  updated_at timestamptz not null default now(),
  updated_by uuid,
  primary key (kind, lang)
);

alter table public.otc_mail_designs enable row level security;
alter table public.otc_mail_texts enable row level security;
create policy otc_mail_designs_admin_read on public.otc_mail_designs for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy otc_mail_designs_admin_insert on public.otc_mail_designs for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy otc_mail_designs_admin_update on public.otc_mail_designs for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy otc_mail_texts_admin_read on public.otc_mail_texts for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy otc_mail_texts_admin_insert on public.otc_mail_texts for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy otc_mail_texts_admin_update on public.otc_mail_texts for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

grant select, insert, update on public.otc_mail_designs to authenticated;
grant select, insert, update on public.otc_mail_texts to authenticated;
grant select, insert, update on public.otc_mail_designs to service_role;
grant select, insert, update on public.otc_mail_texts to service_role;

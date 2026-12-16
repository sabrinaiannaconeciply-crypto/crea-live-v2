-- ----------------------------------------------------------------
-- 16. PRÉ-INSCRIPTIONS (page de pré-lancement)
--     Enregistrées par le site (clé service), jamais lisibles par le public.
create table if not exists public.preinscriptions (
  numero bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  email text not null,
  nom text not null,
  profil text,
  produits text,
  boutique text,
  ville text,
  formule text,
  lien text,
  consentement_le timestamptz not null default now(),
  invite_le timestamptz
);
create unique index if not exists preinscriptions_email_unique on public.preinscriptions (lower(email));
alter table public.preinscriptions enable row level security;
revoke all on public.preinscriptions from anon, authenticated;
grant all on public.preinscriptions to service_role;

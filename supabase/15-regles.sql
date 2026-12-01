-- 15. RÈGLES : statut du vendeur, acceptation de la charte, signalements
alter table public.shops add column if not exists statut_vendeur text check (statut_vendeur in ('particulier','professionnel'));
alter table public.shops add column if not exists numero_entreprise text;
alter table public.shops add column if not exists charte_acceptee_le timestamptz;

create table if not exists public.signalements (
  id uuid primary key default gen_random_uuid(),
  cible_type text not null check (cible_type in ('article','video','createur')),
  cible_id text not null,
  motif text not null,
  message text,
  email text,
  page text,
  traite boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.signalements enable row level security;
drop policy if exists "signalement_ajout_public" on public.signalements;
create policy "signalement_ajout_public" on public.signalements
  for insert with check (length(motif) <= 200 and coalesce(length(message), 0) <= 1000);
-- Tout le monde peut signaler ; personne ne peut lire (sauf toi, dans Supabase)
grant insert on public.signalements to anon, authenticated;
grant all on public.signalements to service_role;

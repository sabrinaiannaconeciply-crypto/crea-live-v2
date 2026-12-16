-- ================================================================
-- AVENUE DES CRÉATEURS — Base de données + sécurité
-- À coller UNE FOIS dans Supabase > SQL Editor > New query > Run.
-- Le script peut être relancé sans danger (il ne supprime aucune donnée).
-- ================================================================

-- ----------------------------------------------------------------
-- 1. PROFILS (privés : seul le propriétaire les voit)
-- ----------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.profiles add column if not exists role text not null default 'client';
alter table public.profiles add column if not exists full_name text;
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists birth_date date;
alter table public.profiles add column if not exists address text;
alter table public.profiles add column if not exists postal_code text;
alter table public.profiles add column if not exists city text;
alter table public.profiles add column if not exists seller_status text;
alter table public.profiles add column if not exists vat_number text;
alter table public.profiles add column if not exists stripe_account_id text;

-- ----------------------------------------------------------------
-- 2. BOUTIQUES (publiques : la vitrine de chaque créateur)
-- ----------------------------------------------------------------
create table if not exists public.shops (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  bio text,
  logo_url text,
  city text,
  categorie text,
  instagram text,
  website text,
  cover_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.shops add column if not exists cover_url text;

-- ----------------------------------------------------------------
-- 3. Colonnes utiles sur les produits existants
-- ----------------------------------------------------------------
alter table public.articles add column if not exists stock integer not null default 1;
alter table public.articles add column if not exists description text;
alter table public.articles add column if not exists categorie text;
alter table public.articles add column if not exists variantes text[] not null default '{}';

-- ----------------------------------------------------------------
-- 4. COMMANDES (écrites uniquement par le webhook Stripe)
-- ----------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_email text,
  shipping_name text,
  shipping_address jsonb,
  status text not null default 'paid',
  amount_total_cents integer not null default 0,
  currency text not null default 'eur',
  stripe_session_id text unique,
  stripe_payment_intent_id text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders (id) on delete cascade,
  product_id text,
  source text,
  variante text,
  seller_id uuid,
  title text,
  unit_price_cents integer not null default 0,
  quantity integer not null default 1,
  buyer_email text,
  shipping_name text,
  shipping_address jsonb,
  created_at timestamptz not null default now()
);
-- Si les tables existaient déjà, on complète les colonnes manquantes
alter table public.order_items add column if not exists source text;
alter table public.order_items add column if not exists variante text;
alter table public.order_items add column if not exists buyer_email text;
alter table public.order_items add column if not exists shipping_name text;
alter table public.order_items add column if not exists shipping_address jsonb;
alter table public.order_items add column if not exists created_at timestamptz not null default now();
create index if not exists order_items_seller_idx on public.order_items (seller_id);

-- ----------------------------------------------------------------
-- 5. Création automatique du profil (et de la boutique) à l'inscription
-- ----------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text := case when new.raw_user_meta_data ->> 'role' = 'vendeur' then 'vendeur' else 'client' end;
  v_shop text := nullif(trim(coalesce(new.raw_user_meta_data ->> 'shop_name', '')), '');
begin
  insert into public.profiles (id, role, full_name)
  values (new.id, v_role, nullif(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;

  if v_role = 'vendeur' and v_shop is not null then
    insert into public.shops (id, name) values (new.id, left(v_shop, 60))
    on conflict (id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profils pour les comptes créés AVANT ce script
insert into public.profiles (id, role)
select id, case when raw_user_meta_data ->> 'role' = 'vendeur' then 'vendeur' else 'client' end
from auth.users
on conflict (id) do nothing;

-- ----------------------------------------------------------------
-- 6. Limite de 15 articles par vendeur (boutique classique)
-- ----------------------------------------------------------------
create or replace function public.limite_articles()
returns trigger
language plpgsql
as $$
begin
  if (select count(*) from public.articles where seller_id::text = new.seller_id::text) >= 15 then
    raise exception 'Limite de 15 articles atteinte pour cette boutique.';
  end if;
  return new;
end;
$$;

drop trigger if exists articles_limite on public.articles;
create trigger articles_limite
  before insert on public.articles
  for each row execute function public.limite_articles();

-- ----------------------------------------------------------------
-- 7. Baisse du stock après paiement (appelée par le webhook uniquement)
-- ----------------------------------------------------------------
create or replace function public.take_stock(p_source text, p_id text, p_qty integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_source = 'video' then
    update public.live_stock set stock = greatest(coalesce(stock, 0) - p_qty, 0) where id::text = p_id;
  elsif p_source = 'boutique' then
    update public.articles set stock = greatest(coalesce(stock, 0) - p_qty, 0) where id::text = p_id;
  end if;
end;
$$;
revoke execute on function public.take_stock(text, text, integer) from public, anon, authenticated;

-- ----------------------------------------------------------------
-- 8. SÉCURITÉ (Row Level Security)
--    On supprime d'abord les anciennes règles « tout public »,
--    puis on crée les nouvelles.
-- ----------------------------------------------------------------
do $$
declare r record;
begin
  for r in
    select policyname, tablename from pg_policies
    where schemaname = 'public'
      and tablename in ('profiles', 'shops', 'articles', 'live_stock', 'orders', 'order_items')
  loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

alter table public.profiles    enable row level security;
alter table public.shops       enable row level security;
alter table public.articles    enable row level security;
alter table public.live_stock  enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

-- Petit raccourci : « l'utilisateur connecté est-il vendeur ? »
create or replace function public.est_vendeur()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'vendeur');
$$;

-- PROFILES : chacun ne voit et ne modifie que le sien
create policy "profil_lecture_soi" on public.profiles
  for select using (auth.uid() = id);
create policy "profil_creation_soi" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profil_modif_soi" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- SHOPS : tout le monde lit, seul le propriétaire écrit
create policy "boutique_lecture_publique" on public.shops
  for select using (true);
create policy "boutique_creation_soi" on public.shops
  for insert with check (auth.uid() = id and public.est_vendeur());
create policy "boutique_modif_soi" on public.shops
  for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "boutique_suppr_soi" on public.shops
  for delete using (auth.uid() = id);

-- ARTICLES : public = articles publiés ; le vendeur gère uniquement les siens
create policy "articles_lecture" on public.articles
  for select using (status = 'published' or seller_id::text = auth.uid()::text);
create policy "articles_creation" on public.articles
  for insert with check (seller_id::text = auth.uid()::text and public.est_vendeur());
create policy "articles_modif" on public.articles
  for update using (seller_id::text = auth.uid()::text) with check (seller_id::text = auth.uid()::text);
create policy "articles_suppr" on public.articles
  for delete using (seller_id::text = auth.uid()::text);

-- LIVE_STOCK (vidéos) : même logique
create policy "videos_lecture" on public.live_stock
  for select using (status = 'actif' or seller_id::text = auth.uid()::text);
create policy "videos_creation" on public.live_stock
  for insert with check (seller_id::text = auth.uid()::text and public.est_vendeur());
create policy "videos_modif" on public.live_stock
  for update using (seller_id::text = auth.uid()::text) with check (seller_id::text = auth.uid()::text);
create policy "videos_suppr" on public.live_stock
  for delete using (seller_id::text = auth.uid()::text);

-- ORDERS : aucune règle = personne ne lit depuis le site (seul le webhook, avec la clé service)
-- ORDER_ITEMS : chaque vendeur voit SES ventes
create policy "ventes_lecture_vendeur" on public.order_items
  for select using (seller_id::text = auth.uid()::text);

-- ----------------------------------------------------------------
-- 9. STOCKAGE (dossier products)
--    Lecture publique ; envoi uniquement dans SON dossier : products/<id-vendeur>/...
-- ----------------------------------------------------------------
update storage.buckets set public = true where id = 'products';

do $$
declare r record;
begin
  for r in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and (coalesce(qual, '') || coalesce(with_check, '')) ilike '%products%'
  loop
    execute format('drop policy if exists %I on storage.objects', r.policyname);
  end loop;
end $$;

create policy "products_lecture_publique" on storage.objects
  for select using (bucket_id = 'products');
create policy "products_envoi_vendeur" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'products' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "products_modif_vendeur" on storage.objects
  for update to authenticated
  using (bucket_id = 'products' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "products_suppr_vendeur" on storage.objects
  for delete to authenticated
  using (bucket_id = 'products' and (storage.foldername(name))[1] = auth.uid()::text);


-- ----------------------------------------------------------------
-- 10. DROITS D'ACCÈS pour le site (sinon : « permission denied for table … »)
--     La sécurité réelle reste assurée par les règles RLS ci-dessus.
-- ----------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.shops, public.articles, public.live_stock to anon, authenticated;
grant insert, update, delete on public.shops, public.articles, public.live_stock to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select on public.order_items to authenticated;
grant execute on function public.est_vendeur() to anon, authenticated;


-- ----------------------------------------------------------------
-- 11. LIVRAISON : frais de port par créateur, objets lourds, suivi des colis
-- ----------------------------------------------------------------
alter table public.shops add column if not exists frais_point_cents integer;
alter table public.shops add column if not exists frais_domicile_cents integer;
alter table public.shops add column if not exists retrait_sur_place boolean not null default false;
alter table public.shops add column if not exists adresse_boutique text;
alter table public.articles add column if not exists supplement_port_cents integer not null default 0;
alter table public.live_stock add column if not exists supplement_port_cents integer not null default 0;
alter table public.order_items add column if not exists livraison text;
alter table public.order_items add column if not exists tracking_number text;
alter table public.order_items add column if not exists transporteur text;
alter table public.order_items add column if not exists shipped_at timestamptz;

-- Le créateur marque SA commande comme expédiée (et seulement la sienne)
create or replace function public.marquer_expedie(p_order uuid, p_numero text, p_transporteur text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.order_items
     set tracking_number = left(p_numero, 60),
         transporteur = left(p_transporteur, 30),
         shipped_at = now()
   where order_id = p_order
     and seller_id::text = auth.uid()::text
     and shipped_at is null;
end;
$$;
revoke execute on function public.marquer_expedie(uuid, text, text) from public, anon;
grant execute on function public.marquer_expedie(uuid, text, text) to authenticated;

-- ----------------------------------------------------------------
-- 12. PAIEMENTS (Stripe Connect) : chaque créateur est payé directement
--     Écrit uniquement par le serveur (clé service) : impossible de tricher.
-- ----------------------------------------------------------------
create table if not exists public.paiements_vendeurs (
  seller_id uuid primary key,
  stripe_account_id text unique not null,
  paiements_actifs boolean not null default false,
  infos_envoyees boolean not null default false,
  maj_le timestamptz not null default now()
);
alter table public.paiements_vendeurs enable row level security;
drop policy if exists "paiements_lecture_publique" on public.paiements_vendeurs;
create policy "paiements_lecture_publique" on public.paiements_vendeurs
  for select using (true);
-- Le public ne voit que « vérifié oui/non », jamais le numéro de compte Stripe
revoke all on public.paiements_vendeurs from anon, authenticated;
grant select (seller_id, paiements_actifs, infos_envoyees) on public.paiements_vendeurs to anon, authenticated;

alter table public.orders add column if not exists seller_id uuid;
alter table public.orders add column if not exists stripe_account_id text;
alter table public.orders add column if not exists commission_cents integer not null default 0;
alter table public.orders add column if not exists refunded_at timestamptz;
alter table public.orders add column if not exists motif_remboursement text;
alter table public.order_items add column if not exists rembourse_le timestamptz;

-- Une commande remboursée ne peut plus être marquée comme expédiée
create or replace function public.marquer_expedie(p_order uuid, p_numero text, p_transporteur text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.order_items
     set tracking_number = left(p_numero, 60),
         transporteur = left(p_transporteur, 30),
         shipped_at = now()
   where order_id = p_order
     and seller_id::text = auth.uid()::text
     and shipped_at is null
     and rembourse_le is null;
end;
$$;
revoke execute on function public.marquer_expedie(uuid, text, text) from public, anon;
grant execute on function public.marquer_expedie(uuid, text, text) to authenticated;


-- ================================================================
-- OPTIONNEL : rattacher les anciens produits (créés sans vendeur) à VOTRE compte.
-- 1) Supabase > Authentication > Users : copiez votre « User UID »
-- 2) Remplacez VOTRE-UID ci-dessous, retirez les « -- » et lancez :
-- update public.articles   set seller_id = 'VOTRE-UID' where seller_id is null;
-- update public.live_stock set seller_id = 'VOTRE-UID' where seller_id is null;
-- ================================================================

-- ----------------------------------------------------------------
-- 13. DROITS DU SERVEUR (clé service_role) : paiements, commandes, webhook
-- ----------------------------------------------------------------
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;

-- ----------------------------------------------------------------
-- 14. order_items.product_id : ancien lien vers la table du premier site (boutique_products)
--     supprimé ; l'id peut venir de « articles » ou de « live_stock ».
-- ----------------------------------------------------------------
alter table public.order_items drop constraint if exists order_items_product_id_fkey;
alter table public.order_items alter column product_id type text using product_id::text;

-- ----------------------------------------------------------------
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

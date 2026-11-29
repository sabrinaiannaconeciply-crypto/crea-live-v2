-- À coller dans Supabase > SQL Editor > Run (une seule fois).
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

// Outils réservés au serveur (routes /api). Ne jamais importer dans une page.
import Stripe from "stripe";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "./supabase";

/** Commission de la plateforme sur les articles (pas sur le port). */
export const COMMISSION = 0.05;

export function stripeServeur(): Stripe | null {
  const cle = process.env.STRIPE_SECRET_KEY;
  return cle ? new Stripe(cle, { apiVersion: "2024-06-20" as any }) : null;
}

export function supabaseAdmin(): SupabaseClient | null {
  const cle = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return cle ? createClient(SUPABASE_URL, cle, { auth: { persistSession: false } }) : null;
}

/** Retrouve l'utilisateur connecté grâce au jeton envoyé par la page (en-tête Authorization). */
export async function utilisateurConnecte(req: Request, admin: SupabaseClient) {
  const jeton = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jeton) return null;
  const { data } = await admin.auth.getUser(jeton);
  return data.user ?? null;
}

/** Relit l'état du compte Stripe du créateur et le recopie dans la base. */
export async function synchroniserCompte(admin: SupabaseClient, compte: Stripe.Account) {
  const actifs = !!compte.charges_enabled;
  const envoyees = !!compte.details_submitted;
  await admin
    .from("paiements_vendeurs")
    .update({ paiements_actifs: actifs, infos_envoyees: envoyees, maj_le: new Date().toISOString() })
    .eq("stripe_account_id", compte.id);
  return { actifs, envoyees };
}

/** Appel à l'API v2 de Stripe (création des comptes créateurs). */
export async function stripeV2(chemin: string, corps: Record<string, any>) {
  const res = await fetch(`https://api.stripe.com${chemin}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      "Stripe-Version": "2026-11-18.endive",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(corps),
  });
  const json: any = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.error?.message || `Erreur Stripe ${res.status}`);
  return json;
}

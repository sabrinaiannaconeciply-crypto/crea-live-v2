import { NextResponse } from "next/server";
import { stripeServeur, supabaseAdmin } from "../../../../lib/serveur";
import { dateLimiteExpedition } from "../../../../lib/livraison";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Lancé automatiquement chaque jour par Vercel (voir vercel.json).
// Règle anti-arnaque : si un colis n'a pas de numéro de suivi 5 jours ouvrables après le paiement,
// le client est remboursé automatiquement par le créateur, et la commission de 5 % est rendue aussi.
export async function GET(req: Request) {
  const secretCron = process.env.CRON_SECRET;
  if (!secretCron || req.headers.get("authorization") !== `Bearer ${secretCron}`) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 401 });
  }

  const stripe = stripeServeur();
  const admin = supabaseAdmin();
  if (!stripe || !admin) return NextResponse.json({ error: "Configuration manquante." }, { status: 503 });

  // Commandes payées depuis au moins 5 jours, pas encore remboursées
  const ilYa5Jours = new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString();
  const { data: commandes, error } = await admin
    .from("orders")
    .select("id, paid_at, stripe_payment_intent_id, stripe_account_id, order_items(livraison, shipped_at)")
    .eq("status", "paid")
    .is("refunded_at", null)
    .not("stripe_account_id", "is", null)
    .lt("paid_at", ilYa5Jours)
    .limit(100);

  if (error) {
    console.error("cron lecture", error);
    return NextResponse.json({ error: "Lecture impossible." }, { status: 500 });
  }

  const maintenant = new Date();
  const resultats: { commande: string; ok: boolean }[] = [];

  for (const c of commandes || []) {
    const lignes: any[] = (c as any).order_items || [];
    const retrait = lignes.some((l) => l.livraison === "retrait");
    const expediee = lignes.length > 0 && lignes.every((l) => !!l.shipped_at);
    if (retrait || expediee || !c.paid_at || !c.stripe_payment_intent_id) continue;
    if (dateLimiteExpedition(c.paid_at) > maintenant) continue;

    try {
      await stripe.refunds.create(
        {
          payment_intent: c.stripe_payment_intent_id,
          refund_application_fee: true,
          reason: "requested_by_customer",
          metadata: { motif: "colis_non_expedie_5_jours", commande: c.id },
        },
        { stripeAccount: c.stripe_account_id as string, idempotencyKey: `remb-${c.id}` }
      );
      const le = new Date().toISOString();
      await admin
        .from("orders")
        .update({ status: "refunded", refunded_at: le, motif_remboursement: "Aucun numéro de suivi après 5 jours ouvrables" })
        .eq("id", c.id);
      await admin.from("order_items").update({ rembourse_le: le }).eq("order_id", c.id);
      resultats.push({ commande: c.id, ok: true });
    } catch (err) {
      console.error("remboursement auto", c.id, err);
      resultats.push({ commande: c.id, ok: false });
    }
  }

  return NextResponse.json({ verifiees: commandes?.length || 0, remboursements: resultats });
}

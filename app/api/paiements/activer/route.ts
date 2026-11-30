import { NextResponse } from "next/server";
import { stripeServeur, stripeV2, supabaseAdmin, utilisateurConnecte } from "../../../../lib/serveur";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Le créateur clique sur « Activer mes paiements » :
// on lui crée (une seule fois) son compte Stripe, puis on l'envoie chez Stripe
// pour vérifier son identité et renseigner son compte bancaire.
export async function POST(req: Request) {
  const stripe = stripeServeur();
  const admin = supabaseAdmin();
  if (!stripe || !admin) {
    return NextResponse.json({ error: "Les paiements ne sont pas encore configurés sur le site." }, { status: 503 });
  }

  const user = await utilisateurConnecte(req, admin);
  if (!user) return NextResponse.json({ error: "Reconnecte-toi puis réessaie." }, { status: 401 });

  const { data: profil } = await admin.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profil?.role !== "vendeur") {
    return NextResponse.json({ error: "Réservé aux créateurs." }, { status: 403 });
  }

  try {
    const origin = new URL(req.url).origin;
    const { data: existant } = await admin
      .from("paiements_vendeurs")
      .select("stripe_account_id")
      .eq("seller_id", user.id)
      .maybeSingle();

    let compteId = existant?.stripe_account_id as string | undefined;
    if (!compteId) {
      const { data: shop } = await admin.from("shops").select("name").eq("id", user.id).maybeSingle();
      // Compte « complet » (comme Standard) : le créateur a son propre tableau de bord Stripe,
      // Stripe prélève ses frais chez lui et gère le risque (pas la plateforme).
      const compte = await stripeV2("/v2/core/accounts", {
        contact_email: user.email || undefined,
        display_name: shop?.name || undefined,
        identity: { country: "be" },
        dashboard: "full",
        configuration: { merchant: { capabilities: { card_payments: { requested: true } } } },
        defaults: {
          currency: "eur",
          responsibilities: { fees_collector: "stripe", losses_collector: "stripe" },
        },
        metadata: { seller_id: user.id },
      });
      compteId = compte.id;
      const { error } = await admin.from("paiements_vendeurs").insert({ seller_id: user.id, stripe_account_id: compteId });
      if (error) {
        console.error("paiements_vendeurs insert", error);
        return NextResponse.json({ error: "Enregistrement impossible. Réessaie dans un instant." }, { status: 500 });
      }
    }

    const lien = await stripeV2("/v2/core/account_links", {
      account: compteId,
      use_case: {
        type: "account_onboarding",
        account_onboarding: {
          configurations: ["merchant"],
          refresh_url: `${origin}/vendeur?onglet=paiements&stripe=relancer`,
          return_url: `${origin}/vendeur?onglet=paiements&stripe=retour`,
        },
      },
    });
    return NextResponse.json({ url: lien.url });
  } catch (err: any) {
    console.error("activer paiements", err);
    const detail = typeof err?.message === "string" ? ` (Stripe : ${err.message.slice(0, 300)})` : "";
    return NextResponse.json({ error: `Stripe a refusé la demande.${detail}` }, { status: 500 });
  }
}

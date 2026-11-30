import { NextResponse } from "next/server";
import { stripeServeur, supabaseAdmin, utilisateurConnecte } from "../../../../lib/serveur";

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
      const compte = await stripe.accounts.create({
        type: "standard",
        country: "BE",
        email: user.email || undefined,
        business_profile: {
          name: shop?.name || undefined,
          url: `${origin}/createur/${user.id}`,
          product_description: "Créations artisanales vendues sur Avenue des Créateurs",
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

    const lien = await stripe.accountLinks.create({
      account: compteId,
      type: "account_onboarding",
      refresh_url: `${origin}/vendeur?onglet=paiements&stripe=relancer`,
      return_url: `${origin}/vendeur?onglet=paiements&stripe=retour`,
    });
    return NextResponse.json({ url: lien.url });
  } catch (err: any) {
    console.error("activer paiements", err);
    const detail = typeof err?.message === "string" ? ` (Stripe : ${err.message.slice(0, 300)})` : "";
    return NextResponse.json({ error: `Stripe a refusé la demande.${detail}` }, { status: 500 });
  }
}

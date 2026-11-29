import { NextResponse } from "next/server";
import { stripeServeur, supabaseAdmin, utilisateurConnecte, synchroniserCompte } from "../../../../lib/serveur";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Au retour de Stripe : on relit l'état du compte du créateur et on le met à jour.
export async function POST(req: Request) {
  const stripe = stripeServeur();
  const admin = supabaseAdmin();
  if (!stripe || !admin) return NextResponse.json({ etat: "non_configure" });

  const user = await utilisateurConnecte(req, admin);
  if (!user) return NextResponse.json({ error: "Reconnecte-toi." }, { status: 401 });

  const { data } = await admin
    .from("paiements_vendeurs")
    .select("stripe_account_id")
    .eq("seller_id", user.id)
    .maybeSingle();
  if (!data?.stripe_account_id) return NextResponse.json({ etat: "aucun" });

  try {
    const compte = await stripe.accounts.retrieve(data.stripe_account_id);
    const { actifs, envoyees } = await synchroniserCompte(admin, compte);
    return NextResponse.json({ etat: actifs ? "actif" : envoyees ? "verification" : "incomplet" });
  } catch (err) {
    console.error("statut paiements", err);
    return NextResponse.json({ error: "Stripe ne répond pas pour le moment." }, { status: 500 });
  }
}

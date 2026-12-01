import { NextResponse } from "next/server";
import Stripe from "stripe";
import { stripeServeur, supabaseAdmin, synchroniserCompte } from "../../../lib/serveur";
import { envoyerEmail, bouton, echapper, URL_SITE } from "../../../lib/email";
import { formatPrix } from "../../../lib/format";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Stripe appelle cette adresse :
//  - quand un paiement est terminé chez un créateur → on enregistre la commande et on baisse le stock ;
//  - quand le compte d'un créateur change (identité vérifiée…) → on met à jour son badge.
// Dans Stripe, ce webhook écoute les « comptes connectés ».
export async function POST(req: Request) {
  const stripe = stripeServeur();
  const admin = supabaseAdmin();
  const signature = req.headers.get("stripe-signature");
  const secrets = [process.env.STRIPE_WEBHOOK_SECRET, process.env.STRIPE_WEBHOOK_SECRET_2].filter(Boolean) as string[];

  if (!stripe || !admin || !signature || secrets.length === 0) {
    return NextResponse.json({ error: "Configuration manquante." }, { status: 400 });
  }

  const corps = await req.text();
  let event: Stripe.Event | null = null;
  for (const secret of secrets) {
    try {
      event = stripe.webhooks.constructEvent(corps, signature, secret);
      break;
    } catch {
      /* on essaie le secret suivant */
    }
  }
  if (!event) return NextResponse.json({ error: "Signature invalide." }, { status: 400 });

  const compteStripe = event.account; // compte du créateur concerné
  const options = compteStripe ? { stripeAccount: compteStripe } : undefined;

  try {
    if (event.type === "account.updated") {
      await synchroniserCompte(admin, event.data.object as Stripe.Account);
      return NextResponse.json({ received: true });
    }

    if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded") {
      return NextResponse.json({ received: true });
    }

    const sessionId = (event.data.object as Stripe.Checkout.Session).id;
    const session = await stripe.checkout.sessions.retrieve(
      sessionId,
      { expand: ["line_items.data.price.product"] },
      options
    );

    if (session.payment_status !== "paid") {
      return NextResponse.json({ received: true });
    }

    // Évite d'enregistrer deux fois la même commande.
    const { data: existing } = await admin
      .from("orders")
      .select("id")
      .eq("stripe_session_id", session.id)
      .maybeSingle();
    if (existing) {
      return NextResponse.json({ received: true });
    }

    const shipping = (session as any).shipping_details || (session as any).collected_information?.shipping_details;
    const nomClient = shipping?.name ?? session.customer_details?.name ?? null;
    const adresse = shipping?.address ?? null;
    const sellerId = session.metadata?.seller_id || null;

    const { data: order, error: orderError } = await admin
      .from("orders")
      .insert({
        buyer_email: session.customer_details?.email ?? null,
        shipping_name: nomClient,
        shipping_address: adresse ? { ...adresse, phone: session.customer_details?.phone ?? null } : null,
        status: "paid",
        amount_total_cents: session.amount_total ?? 0,
        currency: session.currency ?? "eur",
        stripe_session_id: session.id,
        stripe_payment_intent_id: typeof session.payment_intent === "string" ? session.payment_intent : null,
        seller_id: sellerId,
        stripe_account_id: compteStripe ?? null,
        commission_cents: Number(session.metadata?.commission) || 0,
        paid_at: new Date().toISOString(),
      })
      .select("id")
      .single();

    if (orderError || !order) {
      console.error("order insert error", orderError);
      return NextResponse.json({ error: "Commande non enregistrée." }, { status: 500 });
    }

    let modes: Record<string, string> = {};
    try {
      modes = JSON.parse(session.metadata?.livraisons || "{}");
    } catch {
      modes = {};
    }

    const lignesMail: string[] = [];
    for (const line of session.line_items?.data ?? []) {
      const meta = (line.price?.product as Stripe.Product | undefined)?.metadata || {};
      const quantity = line.quantity ?? 1;

      const { error: erreurLigne } = await admin.from("order_items").insert({
        order_id: order.id,
        product_id: meta.product_id || null,
        source: meta.source || null,
        variante: meta.variante || null,
        seller_id: meta.seller_id || sellerId,
        livraison: modes[meta.seller_id || sellerId || "avenue"] || null,
        title: line.description ?? "Article",
        unit_price_cents: line.price?.unit_amount ?? 0,
        quantity,
        buyer_email: session.customer_details?.email ?? null,
        shipping_name: nomClient,
        shipping_address: adresse ? { ...adresse, phone: session.customer_details?.phone ?? null } : null,
      });
      if (erreurLigne) console.error("order_items insert", meta.source, erreurLigne);
      lignesMail.push(`${echapper(line.description ?? "Article")} × ${quantity} — ${formatPrix(line.amount_total ?? 0)}`);

      if (meta.product_id && meta.source && meta.source !== "livraison") {
        await admin.rpc("take_stock", {
          p_source: meta.source,
          p_id: meta.product_id,
          p_qty: quantity,
        });
      }
    }

    // E-mails : « nouvelle vente » au créateur, confirmation au client
    try {
      const liste = `<ul>${lignesMail.map((l) => `<li>${l}</li>`).join("")}</ul>`;
      const total = formatPrix(session.amount_total ?? 0);
      let nomBoutique = "le créateur";
      if (sellerId) {
        const [{ data: shop }, { data: vendeur }] = await Promise.all([
          admin.from("shops").select("name").eq("id", sellerId).maybeSingle(),
          admin.auth.admin.getUserById(sellerId),
        ]);
        nomBoutique = shop?.name || nomBoutique;
        await envoyerEmail(
          vendeur?.user?.email,
          "Nouvelle vente 🎉 — à expédier sous 5 jours ouvrables",
          `<p>Bonne nouvelle ! Tu viens de vendre :</p>${liste}<p>Total payé par le client : <strong>${total}</strong></p>
           <p><strong>Expédie sous 5 jours ouvrables</strong> et ajoute le numéro de suivi dans « Ventes ». Sans numéro de suivi, le client est remboursé automatiquement.</p>
           ${bouton(`${URL_SITE}/vendeur?onglet=ventes`, "Voir la commande et l’adresse")}`
        );
      }
      await envoyerEmail(
        session.customer_details?.email,
        `Merci pour ta commande chez ${nomBoutique} !`,
        `<p>Ta commande est confirmée :</p>${liste}<p>Total : <strong>${total}</strong></p>
         <p>${echapper(nomBoutique)} prépare ton colis et l’expédie sous 5 jours ouvrables. Tu recevras un e-mail avec le numéro de suivi.</p>
         <p>Sans expédition dans ce délai, tu es remboursé automatiquement.</p>
         ${sellerId ? bouton(`${URL_SITE}/createur/${sellerId}`, `Voir la boutique de ${nomBoutique}`) : ""}
         <p style="font-size:13px;color:#a8a29e">Un problème avec ta commande ? Utilise le bouton « Signaler » sur la page du créateur, ou réponds simplement à cet e-mail.</p>`
      );
    } catch (e) {
      console.error("emails commande", e);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("webhook error", err);
    return NextResponse.json({ error: "Erreur de traitement." }, { status: 500 });
  }
}

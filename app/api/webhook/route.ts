import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "../../../lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Stripe appelle cette adresse quand un paiement est terminé.
// On enregistre alors la commande, les lignes par vendeur, et on baisse le stock.
export async function POST(req: Request) {
  const cleStripe = process.env.STRIPE_SECRET_KEY;
  const signature = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!cleStripe || !signature || !secret || !serviceKey) {
    return NextResponse.json({ error: "Configuration manquante." }, { status: 400 });
  }

  const stripe = new Stripe(cleStripe, { apiVersion: "2024-06-20" as any });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Signature invalide." }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true });
  }

  try {
    const sessionId = (event.data.object as Stripe.Checkout.Session).id;
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["line_items.data.price.product"],
    });

    if (session.payment_status !== "paid") {
      return NextResponse.json({ received: true });
    }

    const supabase = createClient(SUPABASE_URL, serviceKey, {
      auth: { persistSession: false },
    });

    // Évite d'enregistrer deux fois la même commande.
    const { data: existing } = await supabase
      .from("orders")
      .select("id")
      .eq("stripe_session_id", session.id)
      .maybeSingle();
    if (existing) {
      return NextResponse.json({ received: true });
    }

    const shipping = (session as any).shipping_details;
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        buyer_email: session.customer_details?.email ?? null,
        shipping_name: shipping?.name ?? null,
        shipping_address: shipping?.address ?? null,
        status: "paid",
        amount_total_cents: session.amount_total ?? 0,
        currency: session.currency ?? "eur",
        stripe_session_id: session.id,
        stripe_payment_intent_id:
          typeof session.payment_intent === "string" ? session.payment_intent : null,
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

    for (const line of session.line_items?.data ?? []) {
      const meta = (line.price?.product as Stripe.Product | undefined)?.metadata || {};
      const quantity = line.quantity ?? 1;

      await supabase.from("order_items").insert({
        order_id: order.id,
        product_id: meta.product_id || null,
        source: meta.source || null,
        variante: meta.variante || null,
        seller_id: meta.seller_id || null,
        livraison: modes[meta.seller_id || "avenue"] || null,
        title: line.description ?? "Article",
        unit_price_cents: line.price?.unit_amount ?? 0,
        quantity,
        buyer_email: session.customer_details?.email ?? null,
        shipping_name: shipping?.name ?? null,
        shipping_address: shipping?.address ?? null,
      });

      if (meta.product_id && meta.source) {
        await supabase.rpc("take_stock", {
          p_source: meta.source,
          p_id: meta.product_id,
          p_qty: quantity,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("webhook error", err);
    return NextResponse.json({ error: "Erreur de traitement." }, { status: 500 });
  }
}

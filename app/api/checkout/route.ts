import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../../../lib/supabase";
import { COMMISSION, supabaseAdmin } from "../../../lib/serveur";
import { infosLivraison, prixLivraison, ModeLivraison, LIBELLES_LIVRAISON } from "../../../lib/livraison";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Source = "boutique" | "video";
type Demande = { id: string; source: Source; variante: string; quantite: number };

const ID_VALIDE = /^[0-9a-zA-Z-]{1,64}$/;
const TABLE: Record<Source, { nom: string; statut: string }> = {
  boutique: { nom: "articles", statut: "published" },
  video: { nom: "live_stock", statut: "actif" },
};

export async function POST(req: Request) {
  const cleStripe = process.env.STRIPE_SECRET_KEY;
  if (!cleStripe) {
    return NextResponse.json(
      { error: "Le paiement n’est pas encore activé sur le site. Revenez bientôt !" },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const items: any[] = Array.isArray(body?.items) ? body.items : [];

    if (items.length === 0) {
      return NextResponse.json({ error: "Votre panier est vide." }, { status: 400 });
    }
    if (items.length > 30) {
      return NextResponse.json({ error: "Votre panier contient trop d’articles." }, { status: 400 });
    }

    // Du navigateur, on ne garde que : quel produit, quelle option, combien.
    // Le prix, le nom et le stock sont relus dans la base (impossible de tricher sur le prix).
    const demandes = new Map<string, Demande>();
    for (const item of items) {
      const id = String(item?.id ?? "");
      const source: Source = item?.source === "video" ? "video" : "boutique";
      const variante = typeof item?.variante === "string" ? item.variante.slice(0, 40) : "";
      const quantite = Number(item?.quantite);
      if (!ID_VALIDE.test(id) || !Number.isInteger(quantite) || quantite < 1 || quantite > 20) {
        return NextResponse.json({ error: "Panier invalide." }, { status: 400 });
      }
      const cle = `${source}|${id}|${variante}`;
      const avant = demandes.get(cle);
      demandes.set(cle, { id, source, variante, quantite: (avant?.quantite || 0) + quantite });
    }

    // Un paiement = un créateur : l'argent va directement sur SON compte Stripe
    const vendeur = String(body?.vendeur ?? "");
    if (!ID_VALIDE.test(vendeur)) {
      return NextResponse.json({ error: "Choisissez la boutique à payer." }, { status: 400 });
    }
    const admin = supabaseAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Le paiement n’est pas encore activé sur le site." }, { status: 503 });
    }
    const { data: compteVendeur } = await admin
      .from("paiements_vendeurs")
      .select("stripe_account_id, paiements_actifs")
      .eq("seller_id", vendeur)
      .maybeSingle();
    if (!compteVendeur?.stripe_account_id || !compteVendeur.paiements_actifs) {
      return NextResponse.json(
        { error: "Ce créateur n’a pas encore activé ses paiements. Ses articles ne peuvent pas encore être achetés." },
        { status: 409 }
      );
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false },
    });

    // Charge les produits demandés, table par table
    const produits: Record<string, any> = {};
    for (const source of ["boutique", "video"] as Source[]) {
      const ids = Array.from(demandes.values())
        .filter((d) => d.source === source)
        .map((d) => d.id);
      if (ids.length === 0) continue;
      const { data, error } = await supabase
        .from(TABLE[source].nom)
        .select("*")
        .in("id", ids)
        .eq("status", TABLE[source].statut);
      if (error) {
        console.error("checkout lecture", error);
        return NextResponse.json({ error: "Lecture des produits impossible." }, { status: 500 });
      }
      (data || []).forEach((p: any) => (produits[`${source}|${p.id}`] = p));
    }

    // Additionne les quantités par produit (toutes options confondues) pour le stock
    const totalParProduit = new Map<string, number>();
    Array.from(demandes.values()).forEach((d) => {
      const k = `${d.source}|${d.id}`;
      totalParProduit.set(k, (totalParProduit.get(k) || 0) + d.quantite);
    });

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
    for (const d of Array.from(demandes.values())) {
      const p = produits[`${d.source}|${d.id}`];
      if (!p) {
        return NextResponse.json(
          { error: "Un article de votre panier n’est plus disponible. Retirez-le puis réessayez." },
          { status: 400 }
        );
      }
      if (String(p.seller_id || "") !== vendeur) {
        return NextResponse.json({ error: "Panier invalide." }, { status: 400 });
      }

      const variantes: string[] = Array.isArray(p.variantes) ? p.variantes.filter(Boolean) : [];
      if (variantes.length > 0 && !variantes.includes(d.variante)) {
        return NextResponse.json(
          { error: `Choisissez une option valide pour « ${p.title} ».` },
          { status: 400 }
        );
      }
      if (variantes.length === 0 && d.variante) {
        return NextResponse.json({ error: "Panier invalide." }, { status: 400 });
      }

      if (typeof p.stock === "number" && p.stock < (totalParProduit.get(`${d.source}|${d.id}`) || 0)) {
        return NextResponse.json(
          { error: `Stock insuffisant pour « ${p.title} » (${p.stock} disponible).` },
          { status: 409 }
        );
      }
      if (!Number.isInteger(p.price_cents) || p.price_cents < 50) {
        return NextResponse.json({ error: `Prix invalide pour « ${p.title} ».` }, { status: 400 });
      }

      lineItems.push({
        price_data: {
          currency: "eur",
          product_data: {
            name: d.variante ? `${p.title} (${d.variante})` : p.title,
            images: p.image_url ? [p.image_url] : [],
            metadata: {
              product_id: String(p.id),
              source: d.source,
              variante: d.variante,
              seller_id: p.seller_id ? String(p.seller_id) : "",
            },
          },
          unit_amount: p.price_cents,
        },
        quantity: d.quantite,
      });
    }

    // Frais de port : un envoi par créateur, au tarif qu'il a fixé (pas de commission dessus)
    const livraisons: Record<string, string> =
      body?.livraisons && typeof body.livraisons === "object" ? body.livraisons : {};
    const vendeurs = Array.from(
      new Set(Object.values(produits).map((p: any) => (p.seller_id ? String(p.seller_id) : "")))
    );
    const idsShops = vendeurs.filter(Boolean);
    const shops: Record<string, any> = {};
    if (idsShops.length > 0) {
      const { data } = await supabase.from("shops").select("*").in("id", idsShops);
      (data || []).forEach((sh: any) => (shops[String(sh.id)] = sh));
    }
    const modesChoisis: Record<string, ModeLivraison> = {};
    for (const v of vendeurs) {
      const infos = infosLivraison(shops[v]);
      const demande = livraisons[v];
      const mode: ModeLivraison =
        demande === "domicile" ? "domicile" : demande === "retrait" && infos.retrait ? "retrait" : "point";
      // Objets lourds : supplément de port fixé par le créateur sur l'article
      const supplements = Array.from(demandes.values()).reduce((t, d) => {
        const p = produits[`${d.source}|${d.id}`];
        const sv = p?.seller_id ? String(p.seller_id) : "";
        const sup = Number.isInteger(p?.supplement_port_cents) ? p.supplement_port_cents : 0;
        return sv === v ? t + sup * d.quantite : t;
      }, 0);
      const prix = mode === "retrait" ? 0 : prixLivraison(infos, mode) + supplements;
      modesChoisis[v || "avenue"] = mode;
      if (prix === 0) continue; // retrait sur place : pas de ligne de paiement
      const nomBoutique = shops[v]?.name || "Avenue des Créateurs";
      lineItems.push({
        price_data: {
          currency: "eur",
          product_data: {
            name: `Livraison – ${nomBoutique} (${LIBELLES_LIVRAISON[mode]})`,
            metadata: { source: "livraison", mode, seller_id: v, product_id: "", variante: "" },
          },
          unit_amount: prix,
        },
        quantity: 1,
      });
    }

    // Commission de la plateforme : 5 % des articles uniquement (jamais sur le port)
    const totalArticles = Array.from(demandes.values()).reduce(
      (t, d) => t + produits[`${d.source}|${d.id}`].price_cents * d.quantite,
      0
    );
    const commission = Math.round(totalArticles * COMMISSION);

    const stripe = new Stripe(cleStripe, { apiVersion: "2024-06-20" as any });
    const origin = new URL(req.url).origin;
    const modeVendeur = modesChoisis[vendeur] || "point";

    // Paiement direct sur le compte du créateur (il est le vendeur ; il gère remboursements et litiges).
    // Les moyens de paiement (carte, Bancontact…) sont ceux activés sur son compte Stripe.
    const session = await stripe.checkout.sessions.create(
      {
        line_items: lineItems,
        mode: "payment",
        locale: "fr",
        phone_number_collection: { enabled: true },
        ...(modeVendeur === "retrait"
          ? {}
          : { shipping_address_collection: { allowed_countries: ["BE", "FR", "LU", "NL"] } }),
        payment_intent_data: {
          application_fee_amount: commission,
          metadata: { seller_id: vendeur, plateforme: "avenue-des-createurs" },
        },
        metadata: {
          livraisons: JSON.stringify(modesChoisis).slice(0, 490),
          seller_id: vendeur,
          commission: String(commission),
        },
        success_url: `${origin}/panier?paiement=succes&vendeur=${vendeur}`,
        cancel_url: `${origin}/panier?paiement=annule`,
      },
      { stripeAccount: compteVendeur.stripe_account_id }
    );

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("checkout error", err);
    return NextResponse.json(
      { error: "Impossible d’ouvrir le paiement pour le moment." },
      { status: 500 }
    );
  }
}

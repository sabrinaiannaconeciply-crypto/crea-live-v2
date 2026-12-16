import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../lib/serveur";
import { envoyerEmail, echapper } from "../../../lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Page de pré-lancement (projet Vercel séparé) : elle envoie ici chaque pré-inscription.
const ORIGINES = ["https://avenue-des-createurs-prelancement.vercel.app"];
const PLACES_FONDATEURS = 50;
const PAGE = "https://avenue-des-createurs-prelancement.vercel.app";

function cors(req: Request) {
  const o = req.headers.get("origin") || "";
  return {
    "Access-Control-Allow-Origin": ORIGINES.includes(o) ? o : ORIGINES[0],
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}

export async function OPTIONS(req: Request) {
  return new Response(null, { status: 204, headers: cors(req) });
}

// Décompte public des places Membres Fondateurs (aucune donnée personnelle).
export async function GET(req: Request) {
  const h = { ...cors(req), "Cache-Control": "public, s-maxage=20, stale-while-revalidate=60" };
  const admin = supabaseAdmin();
  if (!admin) return NextResponse.json({ ok: false }, { status: 503, headers: h });
  const { count, error } = await admin.from("preinscriptions").select("numero", { count: "exact", head: true });
  if (error) return NextResponse.json({ ok: false }, { status: 500, headers: h });
  const inscrits = count || 0;
  return NextResponse.json({ ok: true, places: PLACES_FONDATEURS, restantes: Math.max(0, PLACES_FONDATEURS - inscrits) }, { headers: h });
}

const net = (v: unknown, max = 200) => String(v ?? "").trim().slice(0, max);

export async function POST(req: Request) {
  const h = cors(req);
  const admin = supabaseAdmin();
  if (!admin) return NextResponse.json({ ok: false }, { status: 503, headers: h });
  const b = await req.json().catch(() => ({}));
  if (b?._honey) return NextResponse.json({ ok: true, numero: 0 }, { headers: h }); // robot

  const email = net(b?.email).toLowerCase();
  const nom = net(b?.nom, 120);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !nom || b?.consentement !== "oui") {
    return NextResponse.json({ ok: false, erreur: "Données invalides" }, { status: 400, headers: h });
  }
  const lien = net(b?.lien, 300);
  const fiche = {
    email, nom,
    profil: net(b?.profil, 60) || null,
    produits: net(b?.produits, 300) || null,
    boutique: net(b?.boutique, 120) || null,
    ville: net(b?.ville, 80) || null,
    formule: net(b?.formule, 60) || null,
    lien: /^https?:\/\//i.test(lien) ? lien : null,
  };

  // Déjà inscrit(e) avec cet e-mail ? On renvoie son numéro, sans doublon.
  const { data: existe } = await admin.from("preinscriptions").select("numero").ilike("email", email).maybeSingle();
  if (existe) return NextResponse.json({ ok: true, deja: true, numero: existe.numero, places: PLACES_FONDATEURS }, { headers: h });

  const { data, error } = await admin.from("preinscriptions").insert(fiche).select("numero").single();
  if (error || !data) {
    console.error("preinscription", error);
    return NextResponse.json({ ok: false }, { status: 500, headers: h });
  }
  const numero = data.numero as number;
  const fondateur = numero <= PLACES_FONDATEURS;

  // 1) Confirmation à la personne
  await envoyerEmail(
    email,
    fondateur ? `🏅 Vous êtes le n° ${numero} sur ${PLACES_FONDATEURS} Membres Fondateurs !` : "Votre pré-inscription sur Avenue des Créateurs",
    `<p>Bonjour ${echapper(nom)},</p>
     <p>Merci ! Votre pré-inscription sur <strong>Avenue des Créateurs</strong> est bien enregistrée.</p>
     ${fondateur
       ? `<p style="font-size:18px"><strong>Vous êtes le n° ${numero} sur ${PLACES_FONDATEURS}</strong> : vous faites partie des <strong>Membres Fondateurs</strong> 🏅 et vous profiterez d'avantages exclusifs à l'ouverture.</p>`
       : `<p>Vous êtes le n° ${numero} des pré-inscrits. Les ${PLACES_FONDATEURS} places de Membres Fondateurs sont prises, mais vous serez parmi les premiers prévenus.</p>`}
     <p>📅 <strong>Ouverture des ventes : début 2027.</strong> Vous recevrez un e-mail ce jour-là pour activer votre vitrine.</p>
     <p>Aucun paiement ne vous sera demandé avant l'ouverture.</p>
     <p>Vous connaissez d'autres créateurs, artisans ou commerçants ? Partagez-leur le lien : <a href="${PAGE}" style="color:#22d3ee">${PAGE}</a></p>
     <p>À très vite sur l'Avenue !<br/>Sabrina – Avenue des Créateurs</p>
     <p style="font-size:12px;color:#888">Vous pouvez demander la suppression de vos données à tout moment en répondant à cet e-mail. <a href="${PAGE}/confidentialite.html" style="color:#888">Protection des données</a></p>`
  );

  // 2) Copie pour toi
  const ligne = (k: string, v: string | null) => `<tr><td style="padding:4px 10px;color:#888">${k}</td><td style="padding:4px 10px">${echapper(v || "—")}</td></tr>`;
  await envoyerEmail(
    process.env.ADMIN_EMAIL || process.env.GMAIL_USER,
    `Nouvelle pré-inscription n° ${numero}${fondateur ? " 🏅" : ""} – ${nom}`,
    `<table>${ligne("N°", String(numero) + (fondateur ? " (Membre Fondateur)" : ""))}${ligne("Nom", nom)}${ligne("E-mail", email)}${ligne("Profil", fiche.profil)}${ligne("Produits", fiche.produits)}${ligne("Boutique", fiche.boutique)}${ligne("Ville", fiche.ville)}${ligne("Formule", fiche.formule)}${ligne("Lien", fiche.lien)}</table>`
  );

  return NextResponse.json({ ok: true, numero, places: PLACES_FONDATEURS }, { headers: h });
}

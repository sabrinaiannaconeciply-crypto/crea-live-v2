import { NextResponse } from "next/server";
import { supabaseAdmin, utilisateurConnecte } from "../../../lib/serveur";
import { envoyerEmail, bouton, echapper, URL_SITE } from "../../../lib/email";
import { TRANSPORTEURS, nomTransporteur } from "../../../lib/transporteurs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Appelé juste après « Marquer comme expédiée » : prévient le client par e-mail avec son numéro de suivi.
export async function POST(req: Request) {
  const admin = supabaseAdmin();
  if (!admin) return NextResponse.json({ ok: false });
  const user = await utilisateurConnecte(req, admin);
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const orderId = String(body?.order || "");
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return NextResponse.json({ ok: false }, { status: 400 });

  // Uniquement les lignes de CE créateur, déjà expédiées
  const { data: lignes } = await admin
    .from("order_items")
    .select("title, quantity, source, tracking_number, transporteur, shipped_at, buyer_email, livraison")
    .eq("order_id", orderId)
    .eq("seller_id", user.id);
  const l = (lignes || []).find((x: any) => x.shipped_at);
  if (!l) return NextResponse.json({ ok: false }, { status: 404 });

  const { data: shop } = await admin.from("shops").select("name, adresse_boutique").eq("id", user.id).maybeSingle();
  const nom = shop?.name || "Le créateur";
  const articles = (lignes || [])
    .filter((x: any) => x.source !== "livraison")
    .map((x: any) => `<li>${echapper(x.title)} × ${x.quantity}</li>`)
    .join("");

  let ok: boolean;
  if (l.livraison === "retrait" || l.transporteur === "retrait") {
    ok = await envoyerEmail(
      l.buyer_email,
      `Ta commande chez ${nom} est prête à être retirée`,
      `<p>${echapper(nom)} a préparé ta commande :</p><ul>${articles}</ul>
       ${shop?.adresse_boutique ? `<p>Adresse de retrait : <strong>${echapper(shop.adresse_boutique)}</strong></p>` : ""}
       ${bouton(`${URL_SITE}/createur/${user.id}`, `Voir la page de ${nom}`)}`
    );
  } else {
    const t = TRANSPORTEURS.find((x) => x.id === l.transporteur);
    ok = await envoyerEmail(
      l.buyer_email,
      `Ton colis de ${nom} est parti 📦`,
      `<p>${echapper(nom)} vient d’expédier ta commande :</p><ul>${articles}</ul>
       <p>Transporteur : <strong>${echapper(nomTransporteur(l.transporteur))}</strong><br/>Numéro de suivi : <strong>${echapper(l.tracking_number || "")}</strong></p>
       ${t?.url ? bouton(t.url, `Suivre mon colis sur le site ${t.nom}`) : ""}
       <p style="font-size:13px;color:#a8a29e">Un problème à la réception ? Contacte d’abord ${echapper(nom)}, ou utilise le bouton « Signaler » sur sa page.</p>`
    );
  }
  return NextResponse.json({ ok });
}

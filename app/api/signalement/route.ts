import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../lib/serveur";
import { envoyerEmail, echapper, URL_SITE } from "../../../lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Bouton « Signaler » : enregistre le signalement et prévient l'adresse du site par e-mail.
export async function POST(req: Request) {
  const admin = supabaseAdmin();
  if (!admin) return NextResponse.json({ ok: false }, { status: 503 });
  const b = await req.json().catch(() => ({}));
  const cible_type = ["article", "video", "createur"].includes(b?.cible_type) ? b.cible_type : null;
  const cible_id = String(b?.cible_id || "").slice(0, 80);
  const motif = String(b?.motif || "").slice(0, 200);
  if (!cible_type || !cible_id || !motif) return NextResponse.json({ ok: false }, { status: 400 });
  const message = String(b?.message || "").slice(0, 1000) || null;
  const email = String(b?.email || "").slice(0, 200) || null;
  const page = String(b?.page || "").slice(0, 200) || null;

  const { error } = await admin.from("signalements").insert({ cible_type, cible_id, motif, message, email, page });
  if (error) {
    console.error("signalement", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  await envoyerEmail(
    process.env.ADMIN_EMAIL || process.env.GMAIL_USER,
    `⚑ Signalement : ${motif}`,
    `<p><strong>Motif :</strong> ${echapper(motif)}</p>
     <p><strong>Concerne :</strong> ${echapper(cible_type)} (${echapper(cible_id)})</p>
     ${page ? `<p><strong>Page :</strong> <a href="${URL_SITE}${echapper(page)}" style="color:#22d3ee">${URL_SITE}${echapper(page)}</a></p>` : ""}
     ${message ? `<p><strong>Message :</strong><br/>${echapper(message)}</p>` : ""}
     ${email ? `<p><strong>E-mail de la personne :</strong> ${echapper(email)}</p>` : "<p>Pas d’e-mail laissé.</p>"}`
  );
  return NextResponse.json({ ok: true });
}

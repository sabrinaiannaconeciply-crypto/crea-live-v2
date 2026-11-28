import { createClient } from "@supabase/supabase-js";

// Ces deux valeurs sont publiques (elles sont visibles dans le navigateur).
// Sur Vercel, vous pouvez les remplacer par les variables
// NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY.
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://zxmyyltezdzsusjcdtfw.supabase.co";
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_Gs8P8oR7wcYMshCgWSc31Q_GZ5Nw8Vc";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Taille max d'un fichier sur le plan gratuit Supabase.
export const TAILLE_MAX_FICHIER = 50 * 1024 * 1024;

/**
 * Envoie un fichier dans le dossier du vendeur (products/<id-vendeur>/...).
 * Les règles de sécurité n'autorisent un vendeur à écrire que dans SON dossier.
 */
export async function envoyerFichier(
  userId: string,
  sousDossier: "articles" | "videos" | "boutique",
  fichier: File
): Promise<string> {
  if (fichier.size > TAILLE_MAX_FICHIER) {
    throw new Error("Fichier trop lourd (50 Mo maximum).");
  }
  const ext = (fichier.name.split(".").pop() || "bin").toLowerCase();
  const chemin = `${userId}/${sousDossier}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("products").upload(chemin, fichier, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw new Error("Envoi du fichier impossible : " + error.message);
  return supabase.storage.from("products").getPublicUrl(chemin).data.publicUrl;
}

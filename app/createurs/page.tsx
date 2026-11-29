"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import BandeauPage from "../components/BandeauPage";

const COULEURS = ["#22D3EE", "#EC4899", "#8B5CF6", "#22C55E", "#3B82F6"];

/** Annuaire de tous les créateurs de l'Avenue. */
export default function CreateursPage() {
  const [boutiques, setBoutiques] = useState<any[]>([]);
  const [apercus, setApercus] = useState<Record<string, string[]>>({});
  const [nbArticles, setNbArticles] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [verifies, setVerifies] = useState<Record<string, boolean>>({});
  const [categorie, setCategorie] = useState("Tous");

  useEffect(() => {
    const charger = async () => {
      const [s, a, pv] = await Promise.all([
        supabase.from("shops").select("*").order("created_at", { ascending: false }),
        supabase.from("articles").select("id,seller_id,image_url").eq("status", "published").order("created_at", { ascending: false }),
        supabase.from("paiements_vendeurs").select("seller_id, paiements_actifs"),
      ]);
      const ok: Record<string, boolean> = {};
      (pv.data || []).forEach((r: any) => (ok[String(r.seller_id)] = !!r.paiements_actifs));
      setVerifies(ok);
      const photos: Record<string, string[]> = {};
      const compte: Record<string, number> = {};
      (a.data || []).forEach((p: any) => {
        const k = String(p.seller_id);
        compte[k] = (compte[k] || 0) + 1;
        if (p.image_url && (photos[k] || []).length < 3) photos[k] = [...(photos[k] || []), p.image_url];
      });
      setBoutiques(s.data || []);
      setApercus(photos);
      setNbArticles(compte);
      setLoading(false);
    };
    charger();
  }, []);

  const categories = ["Tous"].concat(
    Array.from(new Set(boutiques.map((b) => b.categorie).filter(Boolean))) as string[]
  );
  const visibles = categorie === "Tous" ? boutiques : boutiques.filter((b) => b.categorie === categorie);

  return (
    <main>
      <BandeauPage titre="Les créateurs" sousTitre="Découvre les talents derrière les créations" />

      <div className="conteneur">
        {categories.length > 2 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map((c) => (
              <button key={c} type="button" onClick={() => setCategorie(c)} className={`puce ${categorie === c ? "puce-active" : ""}`}>
                {c}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <p className="text-stone-400 text-center py-10">Chargement…</p>
        ) : visibles.length === 0 ? (
          <div className="carte p-12 text-center text-stone-400">
            Les premiers créateurs arrivent bientôt.{" "}
            <Link href="/inscription?role=vendeur" className="text-cyan-400 font-semibold">Ouvre ta boutique →</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {visibles.map((b, i) => {
              const c = COULEURS[i % COULEURS.length];
              const photos = apercus[String(b.id)] || [];
              const nb = nbArticles[String(b.id)] || 0;
              return (
                <Link key={b.id} href={`/createur/${b.id}`} className="carte carte-survol overflow-hidden block">
                  <div className="h-20 relative" style={{ background: b.cover_url ? undefined : `linear-gradient(120deg, ${c}66, #1e1b4b)` }}>
                    {b.cover_url && <img src={b.cover_url} alt="" className="w-full h-full object-cover rounded-none" />}
                  </div>
                  <div className="px-4 pb-5 text-center">
                    {b.logo_url ? (
                      <img src={b.logo_url} alt="" className="w-20 h-20 -mt-10 mx-auto rounded-full object-cover border-4 border-[#0b0b0b] relative" style={{ boxShadow: `0 0 0 2px ${c}` }} />
                    ) : (
                      <div className="w-20 h-20 -mt-10 mx-auto rounded-full bg-[#2a2433] border-4 border-[#0b0b0b] relative flex items-center justify-center font-serif text-3xl" style={{ boxShadow: `0 0 0 2px ${c}`, color: c }}>
                        {String(b.name || "?").charAt(0).toUpperCase()}
                      </div>
                    )}
                    <p className="font-bold mt-3 truncate">
                      {b.name}
                      {verifies[String(b.id)] && <span className="text-emerald-300 ml-1.5" title="Identité vérifiée par Stripe">✓</span>}
                    </p>
                    <p className="text-[11px] font-bold uppercase tracking-[0.15em] mt-0.5 truncate" style={{ color: c }}>
                      {[b.categorie, b.city].filter(Boolean).join(" · ") || `${nb} création${nb > 1 ? "s" : ""}`}
                    </p>
                    {photos.length > 0 && (
                      <div className="flex justify-center gap-1.5 mt-3">
                        {photos.map((url) => (
                          <img key={url} src={url} alt="" className="w-11 h-11 object-cover rounded-md" />
                        ))}
                      </div>
                    )}
                    <p className="text-sm font-semibold text-stone-200 mt-3">Voir son profil →</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

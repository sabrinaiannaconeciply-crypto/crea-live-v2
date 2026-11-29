"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import { chargerBoutique, Boutique } from "../../../lib/compte";
import CarteArticle from "../../components/CarteArticle";
import CarteVideo from "../../components/CarteVideo";

/** Page publique d'un créateur : sa présentation, ses articles et ses vidéos. */
export default function PageCreateur() {
  const params = useParams();
  const id = String((params as any)?.id || "");
  const [boutique, setBoutique] = useState<Boutique | null>(null);
  const [articles, setArticles] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const charger = async () => {
      const [b, a, v] = await Promise.all([
        chargerBoutique(id),
        supabase.from("articles").select("*").eq("seller_id", id).eq("status", "published").order("created_at", { ascending: false }),
        supabase.from("live_stock").select("*").eq("seller_id", id).eq("status", "actif").order("created_at", { ascending: false }),
      ]);
      setBoutique(b);
      setArticles(a.data || []);
      setVideos(v.data || []);
      setLoading(false);
    };
    charger();
  }, [id]);

  if (loading) {
    return <p className="text-stone-500 text-center py-24">Chargement…</p>;
  }

  if (!boutique) {
    return (
      <main className="conteneur py-24 text-center">
        <h1 className="titre-page mb-4">Créateur introuvable</h1>
        <Link href="/boutique" className="btn-contour mt-6">Retour à la boutique</Link>
      </main>
    );
  }

  const instagram = boutique.instagram?.replace(/^@/, "").trim();

  return (
    <main>
      <section className="border-b border-white/10 bg-gradient-to-b from-black/50 to-transparent">
        <div className="conteneur py-14 flex flex-col md:flex-row items-center md:items-start gap-8 text-center md:text-left">
          {boutique.logo_url ? (
            <img src={boutique.logo_url} alt={boutique.name} className="w-32 h-32 rounded-full object-cover border-2 border-yellow-400" />
          ) : (
            <div className="w-32 h-32 rounded-full bg-white/5 border-2 border-yellow-400 flex items-center justify-center font-serif text-5xl text-white">
              {boutique.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="max-w-2xl">
            <p className="surtitre mb-2">
              {[boutique.categorie, boutique.city].filter(Boolean).join(" · ") || "Créateur"}
            </p>
            <h1 className="titre-page">{boutique.name}</h1>
            {boutique.bio && <p className="text-stone-300 mt-4 whitespace-pre-line">{boutique.bio}</p>}
            <div className="flex flex-wrap gap-3 mt-6 justify-center md:justify-start">
              {instagram && (
                <a href={`https://instagram.com/${instagram}`} target="_blank" rel="noopener noreferrer" className="btn-discret">
                  Instagram @{instagram}
                </a>
              )}
              {boutique.website && (
                <a href={boutique.website.startsWith("http") ? boutique.website : `https://${boutique.website}`} target="_blank" rel="noopener noreferrer" className="btn-discret">
                  Site web
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="conteneur py-14 space-y-16">
        {videos.length > 0 && (
          <section>
            <h2 className="titre-section mb-8">En vidéo</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {videos.map((p) => <CarteVideo key={p.id} produit={p} />)}
            </div>
          </section>
        )}
        <section>
          <h2 className="titre-section mb-8">La boutique</h2>
          {articles.length === 0 ? (
            <div className="carte p-12 text-center text-stone-400">Aucun article en boutique pour le moment.</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
              {articles.map((p) => <CarteArticle key={p.id} article={p} />)}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

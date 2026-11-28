"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import { chargerNomsBoutiques } from "../lib/compte";
import CarteVideo from "./components/CarteVideo";

// 👉 Collez ici le lien public de votre bannière Canva (Supabase Storage > products > Copy URL).
// Laissez vide pour garder le fond dégradé noir.
const BANNIERE_URL = "";

export default function HomePage() {
  const [videos, setVideos] = useState<any[]>([]);
  const [noms, setNoms] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const charger = async () => {
      const { data } = await supabase
        .from("live_stock")
        .select("*")
        .eq("status", "actif")
        .order("created_at", { ascending: false })
        .limit(4);
      const liste = data || [];
      setVideos(liste);
      setNoms(await chargerNomsBoutiques(liste.map((p: any) => p.seller_id)));
      setLoading(false);
    };
    charger();
  }, []);

  return (
    <main>
      {/* BANNIÈRE */}
      <section className="relative w-full min-h-[420px] md:min-h-[520px] overflow-hidden border-b border-stone-800 flex items-center justify-center bg-gradient-to-b from-black via-stone-950 to-stone-900">
        {BANNIERE_URL && (
          <>
            <img
              src={BANNIERE_URL}
              alt=""
              className="absolute inset-0 w-full h-full object-cover rounded-none"
            />
            <div className="absolute inset-0 bg-black/55" />
          </>
        )}
        <div className="relative z-10 text-center px-6 py-16">
          <p className="surtitre mb-5">Créations artisanales · Vidéos shoppables</p>
          <h1 className="text-5xl md:text-7xl font-serif text-amber-500 mb-5 tracking-widest uppercase">
            Avenue des Créateurs
          </h1>
          <p className="text-lg md:text-xl text-stone-300 font-light mb-10 tracking-wide">
            La plateforme qui met les créateurs en lumière.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/boutique" className="btn-or px-8">
              Découvrir la boutique
            </Link>
            <Link href="/live" className="btn-contour px-8">
              Voir les vidéos
            </Link>
          </div>
        </div>
      </section>

      <div className="conteneur py-16">
        {/* Les 3 blocs */}
        <div className="grid md:grid-cols-3 gap-6 mb-20">
          {[
            { n: "1", t: "La Boutique", d: "Explorez les créations disponibles.", href: "/boutique", cta: "Voir la boutique" },
            { n: "2", t: "Les Vidéos", d: "Regardez les créateurs présenter leurs produits.", href: "/live", cta: "Découvrir les vidéos" },
            { n: "3", t: "Espace Créateur", d: "Ouvrez votre boutique et vendez vos créations.", href: "/inscription?role=vendeur", cta: "Ouvrir ma boutique" },
          ].map((b) => (
            <div key={b.n} className="carte carte-survol p-8 flex flex-col justify-between">
              <div>
                <p className="text-amber-500/60 font-serif text-4xl mb-3">{b.n}</p>
                <h2 className="text-2xl font-serif text-amber-500 mb-2">{b.t}</h2>
                <p className="text-stone-400 text-sm mb-6">{b.d}</p>
              </div>
              <Link href={b.href} className="text-sm font-semibold text-amber-500 hover:text-amber-400 transition">
                {b.cta} →
              </Link>
            </div>
          ))}
        </div>

        {/* Vitrine vidéo */}
        <section className="border-t border-stone-800 pt-16">
          <div className="flex items-end justify-between gap-4 mb-8">
            <h2 className="titre-section">Dernières présentations</h2>
            <Link href="/live" className="text-sm text-amber-500 hover:text-amber-400 whitespace-nowrap">
              Toutes les vidéos →
            </Link>
          </div>
          {loading ? (
            <p className="text-stone-500 text-center py-10">Chargement…</p>
          ) : videos.length === 0 ? (
            <div className="carte p-16 text-center">
              <p className="text-stone-400 text-lg">Aucune vidéo publiée pour le moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              {videos.map((p) => (
                <CarteVideo key={p.id} produit={p} nomBoutique={noms[p.seller_id]} />
              ))}
            </div>
          )}
        </section>

        {/* Appel aux créateurs */}
        <section className="mt-20 carte p-10 md:p-14 text-center bg-gradient-to-b from-stone-950 to-black">
          <p className="surtitre mb-3">Vous êtes créateur ?</p>
          <h2 className="titre-section mb-4">Ouvrez votre boutique en quelques minutes</h2>
          <p className="text-stone-400 max-w-xl mx-auto mb-8">
            Créez votre profil, ajoutez jusqu’à 15 articles en boutique et autant de vidéos que vous voulez.
            Vous ne payez qu’une petite commission quand vous vendez.
          </p>
          <Link href="/inscription?role=vendeur" className="btn-or px-8">
            Devenir créateur
          </Link>
        </section>
      </div>
    </main>
  );
}

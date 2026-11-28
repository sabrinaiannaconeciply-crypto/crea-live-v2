"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";

export default function HomePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase
        .from("live_stock")
        .select("*")
        .eq("status", "actif")
        .order("created_at", { ascending: false });

      if (!error && data) setProducts(data);
      setLoading(false);
    };
    fetchProducts();
  }, []);

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-amber-500 selection:text-black">
      {/* Navigation */}
      <header className="bg-black border-b border-stone-800 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-[0.2em] text-amber-500 uppercase font-serif">
            Avenue des Créateurs
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide">
            <Link href="/boutique" className="text-stone-300 hover:text-amber-400 transition">Boutique</Link>
            <Link href="/vendeur" className="text-stone-300 hover:text-amber-400 transition">Espace Vendeur</Link>
            <Link href="/live" className="text-stone-300 hover:text-amber-400 transition">Espace Vidéo</Link>
            <Link href="/connexion" className="border border-amber-500 text-amber-500 px-5 py-2 rounded-full hover:bg-amber-500 hover:text-black transition">
              Connexion
            </Link>
          </nav>
        </div>
      </header>

      {/* BANNIÈRE NOIR & OR */}
      <section className="relative w-full h-[400px] md:h-[500px] overflow-hidden bg-gradient-to-b from-black via-stone-950 to-stone-900 border-b border-stone-800 flex items-center justify-center">
        <div className="relative z-10 text-center px-6">
          <h1 className="text-4xl md:text-6xl font-serif text-amber-500 mb-4 tracking-widest uppercase">
            Avenue des Créateurs
          </h1>
          <p className="text-lg md:text-xl text-stone-400 font-light mb-8 tracking-wide">
            La plateforme qui met les créateurs en lumière.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/boutique" className="bg-amber-500 text-black font-bold py-3 px-8 rounded-full hover:bg-amber-400 transition">
              Découvrir la boutique
            </Link>
            <Link href="/live" className="border border-stone-500 text-stone-200 font-medium py-3 px-8 rounded-full hover:border-amber-500 hover:text-amber-500 transition">
              Voir les vidéos
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION PRINCIPALE */}
      <main className="max-w-6xl mx-auto px-6 py-16">
        {/* Les 3 blocs */}
        <div className="grid md:grid-cols-3 gap-6 mb-20">
          <div className="bg-stone-950 p-8 rounded-2xl border border-stone-800 hover:border-amber-500/50 transition flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-serif text-amber-500 mb-2">1. La Boutique</h2>
              <p className="text-stone-400 text-sm mb-6">Explorez les créations disponibles.</p>
            </div>
            <Link href="/boutique" className="text-sm font-semibold text-amber-500 hover:text-amber-400 transition">Voir la Boutique →</Link>
          </div>

          <div className="bg-stone-950 p-8 rounded-2xl border border-stone-800 hover:border-amber-500/50 transition flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-serif text-amber-500 mb-2">2. Espace Vendeur</h2>
              <p className="text-stone-400 text-sm mb-6">Gérez vos ventes et votre stock.</p>
            </div>
            <Link href="/vendeur" className="text-sm font-semibold text-amber-500 hover:text-amber-400 transition">Accéder à mon Espace →</Link>
          </div>

          <div className="bg-stone-950 p-8 rounded-2xl border border-stone-800 hover:border-amber-500/50 transition flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-serif text-amber-500 mb-2">3. Les Vidéos</h2>
              <p className="text-stone-400 text-sm mb-6">Regardez les créateurs présenter leurs produits.</p>
            </div>
            <Link href="/live" className="text-sm font-semibold text-amber-500 hover:text-amber-400 transition">Découvrir les vidéos →</Link>
          </div>
        </div>

        {/* Vitrine vidéo */}
        <div className="border-t border-stone-800 pt-16">
          <h2 className="text-3xl font-serif text-amber-500 mb-8 tracking-wide">Dernières présentations</h2>
          {loading ? (
            <p className="text-stone-400 text-center py-10">Chargement...</p>
          ) : products.length === 0 ? (
            <div className="bg-stone-950 p-16 rounded-3xl border border-stone-800 text-center">
              <p className="text-stone-400 text-lg">Aucune vidéo publiée pour le moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {products.map((p) => (
                <div key={p.id} className="bg-stone-950 rounded-3xl overflow-hidden border border-stone-800 flex flex-col">
                  {p.video_url && (
                    <div className="bg-black aspect-video">
                      <video src={p.video_url} controls className="w-full h-full object-contain" />
                    </div>
                  )}
                  <div className="p-8 flex-grow">
                    <div className="flex gap-6 items-start">
                      {p.image_url ? (
                        <img src={p.image_url} alt={p.title} className="w-24 h-24 object-cover rounded-xl border border-stone-800" />
                      ) : (
                        <div className="w-24 h-24 bg-stone-900 rounded-xl flex items-center justify-center text-xs text-stone-500">Sans photo</div>
                      )}
                      <div>
                        <h3 className="font-semibold text-xl text-white">{p.title}</h3>
                        <p className="text-amber-500 font-bold text-lg mt-1">{(p.price_cents / 100).toFixed(2)} €</p>
                        <p className="text-sm text-stone-400 mt-1">Stock : {p.stock}</p>
                      </div>
                    </div>
                    {p.variantes && p.variantes.length > 0 && (
                      <div className="mt-6">
                        <p className="text-sm text-stone-400 mb-3">Choisir une option :</p>
                        <div className="flex flex-wrap gap-2">
                          {p.variantes.map((v: string) => (
                            <button key={v} onClick={() => alert(`Ajouté : ${v}`)} className="px-4 py-2 border border-stone-700 text-stone-300 text-sm rounded-lg hover:bg-amber-500 hover:text-black hover:border-amber-500 transition">
                              {v}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-stone-800 py-8 text-center text-sm text-stone-500">
        © {new Date().getFullYear()} Avenue des Créateurs — Tous droits réservés
      </footer>
    </div>
  );
}

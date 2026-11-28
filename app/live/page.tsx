"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function VideoPage() {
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
    <div className="min-h-screen bg-black text-white font-sans">
      <header className="bg-black border-b border-stone-800 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-widest text-amber-500 uppercase">
            Avenue des <span className="text-white">Créateurs</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide">
            <Link href="/" className="text-stone-300 hover:text-amber-400 transition">Accueil</Link>
            <Link href="/boutique" className="text-stone-300 hover:text-amber-400 transition">Boutique</Link>
            <Link href="/vendeur" className="text-stone-300 hover:text-amber-400 transition">Espace Vendeur</Link>
            <Link href="/live" className="text-amber-500 font-bold">Espace Vidéo</Link>
            <Link href="/connexion" className="border border-amber-500 text-amber-500 px-5 py-2 rounded-full hover:bg-amber-500 hover:text-black transition">
              Connexion
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-16">
        <div className="mb-8">
          <h1 className="text-4xl font-serif text-amber-500 mb-2">Espace Vidéo</h1>
          <p className="text-stone-400">Créez votre vitrine vidéo et ajoutez vos produits.</p>
        </div>

        {loading ? (
          <p className="text-stone-400 text-center py-10">Chargement...</p>
        ) : products.length === 0 ? (
          <div className="bg-stone-950 p-16 rounded-3xl border border-stone-800 text-center">
            <p className="text-stone-400 text-lg">Aucune vidéo pour le moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {products.map((p) => (
              <div key={p.id} className="bg-stone-950 rounded-2xl border border-stone-800 overflow-hidden">
                {p.video_url && (
                  <div className="bg-black aspect-video">
                    <video src={p.video_url} controls className="w-full h-full object-contain" />
                  </div>
                )}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-2">{p.title}</h3>
                  <p className="text-amber-500 font-bold text-lg mb-4">{(p.price_cents / 100).toFixed(2)} €</p>
                  <p className="text-sm text-stone-400">Stock : {p.stock}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

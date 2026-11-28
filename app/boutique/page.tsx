"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function BoutiquePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase
        .from("articles")
        .select("*")
        .eq("status", "published")
        .order("created_at", { ascending: false });

      if (!error && data) setProducts(data);
      setLoading(false);
    };
    fetchProducts();
  }, []);

  return (
    <div className="min-h-screen bg-black text-white font-sans">
      {/* Navigation */}
      <header className="bg-black border-b border-stone-800 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-widest text-amber-500 uppercase">
            Avenue des <span className="text-white">Créateurs</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide">
            <Link href="/" className="text-stone-300 hover:text-amber-400 transition">Accueil</Link>
            <Link href="/boutique" className="text-amber-500 font-bold">Boutique</Link>
            <Link href="/vendeur" className="text-stone-300 hover:text-amber-400 transition">Espace Vendeur</Link>
            <Link href="/live" className="text-stone-300 hover:text-amber-400 transition">Espace Vidéo</Link>
            <Link href="/connexion" className="border border-amber-500 text-amber-500 px-5 py-2 rounded-full hover:bg-amber-500 hover:text-black transition">
              Connexion
            </Link>
          </nav>
        </div>
      </header>

      {/* Contenu */}
      <main className="max-w-6xl mx-auto px-6 py-16">
        <div className="mb-12">
          <h1 className="text-4xl font-serif text-amber-500 mb-4 tracking-wide">La Boutique</h1>
          <p className="text-stone-400 text-lg">Découvrez les créations disponibles et payez en toute sécurité.</p>
        </div>

        {loading ? (
          <p className="text-stone-400 text-center py-10">Chargement des articles...</p>
        ) : products.length === 0 ? (
          <div className="bg-stone-950 p-16 rounded-3xl border border-stone-800 text-center">
            <p className="text-stone-400 text-lg">Aucun article publié pour le moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((p) => (
              <div key={p.id} className="bg-stone-950 rounded-2xl border border-stone-800 overflow-hidden flex flex-col hover:border-amber-500/50 transition">
                {p.image_url ? (
                  <img src={p.image_url} alt={p.title} className="w-full h-64 object-cover" />
                ) : (
                  <div className="w-full h-64 bg-stone-900 flex items-center justify-center text-stone-600">Sans photo</div>
                )}
                
                <div className="p-6 flex-grow">
                  <h2 className="font-bold text-xl text-white mb-1">{p.title}</h2>
                  <p className="text-amber-500 font-bold text-2xl mb-4">{(p.price_cents / 100).toFixed(2)} €</p>
                  <p className="text-sm text-stone-400 mb-6">Disponible : {p.stock} en stock</p>
                  
                  <button 
                    onClick={() => alert(`Ajouté au panier : ${p.title}`)}
                    className="w-full bg-amber-500 text-black font-bold py-3 rounded-xl hover:bg-amber-400 transition"
                  >
                    Ajouter au panier
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

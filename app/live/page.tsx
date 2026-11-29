"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { chargerNomsBoutiques } from "../../lib/compte";
import CarteVideo from "../components/CarteVideo";
import BandeauPage from "../components/BandeauPage";

export default function VideoPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [noms, setNoms] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [categorie, setCategorie] = useState("Toutes");

  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await supabase
        .from("live_stock")
        .select("*")
        .eq("status", "actif")
        .order("created_at", { ascending: false });
      const liste = data || [];
      setProducts(liste);
      setNoms(await chargerNomsBoutiques(liste.map((p: any) => p.seller_id)));
      setLoading(false);
    };
    fetchProducts();
  }, []);

  const categories = ["Toutes"].concat(
    Array.from(new Set(products.map((p) => p.categorie).filter(Boolean))) as string[]
  );
  const visibles =
    categorie === "Toutes" ? products : products.filter((p) => p.categorie === categorie);

  return (
    <main>
      <BandeauPage titre="Les vidéos" sousTitre="Les créateurs présentent leurs produits : regardez, choisissez, ajoutez au panier." />
      <div className="conteneur">

      {categories.length > 2 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategorie(c)}
              className={`puce rounded-full ${categorie === c ? "puce-active" : ""}`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <p className="text-stone-500 text-center py-10">Chargement…</p>
      ) : visibles.length === 0 ? (
        <div className="carte p-16 text-center">
          <p className="text-stone-400 text-lg">Aucune vidéo pour le moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {visibles.map((p) => (
            <CarteVideo key={p.id} produit={p} nomBoutique={noms[p.seller_id]} />
          ))}
        </div>
      )}
      </div>
    </main>
  );
}

"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { chargerNomsBoutiques } from "../../lib/compte";
import CarteArticle from "../components/CarteArticle";

export default function BoutiquePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [noms, setNoms] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState("Toutes");

  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await supabase
        .from("articles")
        .select("*")
        .eq("status", "published")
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
  const q = recherche.trim().toLowerCase();
  const parCategorie =
    categorie === "Toutes" ? products : products.filter((p) => p.categorie === categorie);
  const filtres = q
    ? parCategorie.filter(
        (p) =>
          (p.title || "").toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q) ||
          (noms[p.seller_id] || "").toLowerCase().includes(q)
      )
    : parCategorie;

  return (
    <main className="conteneur py-16">
      <div className="mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <h1 className="titre-page">La Boutique</h1>
          <p className="sous-titre">Découvrez les créations disponibles et payez en toute sécurité.</p>
        </div>
        <input
          type="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Rechercher une création, un créateur…"
          className="champ md:max-w-xs"
        />
      </div>

      {categories.length > 2 && (
        <div className="flex flex-wrap gap-2 mb-10">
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
        <p className="text-stone-500 text-center py-10">Chargement des articles…</p>
      ) : filtres.length === 0 ? (
        <div className="carte p-16 text-center">
          <p className="text-stone-400 text-lg">
            {products.length === 0 ? "Aucun article publié pour le moment." : "Aucun résultat pour cette recherche."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
          {filtres.map((p) => (
            <CarteArticle key={p.id} article={p} nomBoutique={noms[p.seller_id]} />
          ))}
        </div>
      )}
    </main>
  );
}

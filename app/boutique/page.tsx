"use client";

import { useState, useEffect, Fragment } from "react";
import { supabase } from "../../lib/supabase";
import { chargerNomsBoutiques } from "../../lib/compte";
import CarteArticle from "../components/CarteArticle";
import BandeauPage from "../components/BandeauPage";
import BulleSpray, { BULLES } from "../components/BulleSpray";

const PAR_PAGE = 30;
// Une bulle après le 3e produit, puis toutes les 9 cases
const avecBulleApres = (i: number) => i === 2 || (i > 2 && (i - 2) % 9 === 0);

export default function BoutiquePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [noms, setNoms] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState("Toutes");
  const [visibles, setVisibles] = useState(PAR_PAGE);

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("categorie");
    if (c) setCategorie(c);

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

  useEffect(() => setVisibles(PAR_PAGE), [categorie, recherche]);

  const categories = ["Toutes"].concat(
    Array.from(new Set(products.map((p) => p.categorie).filter(Boolean))) as string[]
  );
  const nbCreateurs = new Set(products.map((p) => p.seller_id).filter(Boolean)).size;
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
  const affiches = filtres.slice(0, visibles);
  const montrerBulles = filtres.length >= 4;

  return (
    <main>
      <BandeauPage
        titre="La boutique"
        sousTitre={
          loading
            ? "Fait main, près de chez toi"
            : `${products.length} création${products.length > 1 ? "s" : ""}${nbCreateurs ? ` de ${nbCreateurs} créateur${nbCreateurs > 1 ? "s" : ""}` : ""} · fait main, près de chez toi`
        }
      >
        <label className="flex items-center gap-2.5 bg-black/80 border-2 border-cyan-400 rounded-full px-4 py-2.5 md:w-80">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22D3EE" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
          <span className="sr-only">Rechercher</span>
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Une création, un créateur…"
            className="bg-transparent border-0 text-white text-sm outline-none w-full placeholder-stone-500"
          />
        </label>
      </BandeauPage>

      <div className="conteneur">
        {categories.length > 2 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategorie(c)}
                className={`puce ${categorie === c ? "puce-active" : ""}`}
              >
                {c === "Toutes" ? "Tout" : c}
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
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
              {affiches.map((p, i) => (
                <Fragment key={p.id}>
                  <CarteArticle article={p} nomBoutique={noms[p.seller_id]} />
                  {montrerBulles && avecBulleApres(i) && i < affiches.length - 1 && (
                    <BulleSpray bulle={BULLES[(i === 2 ? 0 : Math.floor((i - 2) / 9)) % BULLES.length]} />
                  )}
                </Fragment>
              ))}
            </div>
            {filtres.length > visibles && (
              <div className="text-center mt-8">
                <button type="button" onClick={() => setVisibles(visibles + PAR_PAGE)} className="btn-contour px-6 py-3 text-sm">
                  Voir plus de créations ({filtres.length - visibles})
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

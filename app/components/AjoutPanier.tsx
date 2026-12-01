"use client";

import { useState } from "react";
import { ajouterAuPanier, SourceProduit } from "../../lib/panier";

type Props = {
  source: SourceProduit;
  produit: {
    id: string | number;
    title: string;
    price_cents: number;
    image_url?: string | null;
    stock?: number | null;
    seller_id?: string | null;
    variantes?: string[] | null;
    supplement_port_cents?: number | null;
  };
  compact?: boolean;
};

/** Choix de la variante (S, M, L…) + bouton « Ajouter au panier ». */
export default function AjoutPanier({ source, produit, compact }: Props) {
  const variantes = (produit.variantes || []).filter((v) => v && v.trim() !== "");
  const [choix, setChoix] = useState<string>(variantes.length === 1 ? variantes[0] : "");
  const [quantite, setQuantite] = useState(1);
  const [retour, setRetour] = useState<{ texte: string; ok: boolean } | null>(null);

  const stock = typeof produit.stock === "number" ? produit.stock : null;
  const epuise = stock !== null && stock <= 0;
  const doitChoisir = variantes.length > 0 && !choix;

  const ajouter = () => {
    if (doitChoisir || epuise) return;
    const ok = ajouterAuPanier({
      id: String(produit.id),
      source,
      title: produit.title,
      price_cents: produit.price_cents,
      image_url: produit.image_url || "",
      variante: choix,
      seller_id: produit.seller_id || null,
      stock_max: stock,
      supplement_port: produit.supplement_port_cents || 0,
      quantite,
    });
    setRetour(
      ok
        ? { texte: quantite > 1 ? `${quantite} ajoutés au panier ✓` : "Ajouté au panier ✓", ok: true }
        : { texte: stock !== null ? `Il n’en reste que ${stock} (panier compris)` : "Stock maximum atteint", ok: false }
    );
    setTimeout(() => setRetour(null), 2200);
  };

  return (
    <div className="flex flex-col gap-2">
      {variantes.length > 0 && (
        <div>
          <p className="text-[10px] text-stone-500 mb-1.5 uppercase tracking-wider">Option</p>
          <div className="flex flex-wrap gap-2">
            {variantes.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setChoix(v)}
                aria-pressed={choix === v}
                className={`puce ${compact ? "px-2.5 py-1 text-xs" : ""} ${choix === v ? "puce-active" : ""}`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      )}

      {!epuise && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] text-stone-500 uppercase tracking-wider">Quantité</span>
          <div className="flex items-center border border-white/15 rounded-full">
            <button
              type="button"
              onClick={() => setQuantite((q) => Math.max(1, q - 1))}
              className="w-8 h-8 text-lg leading-none text-stone-300 hover:text-white disabled:opacity-30"
              disabled={quantite <= 1}
              aria-label="Une de moins"
            >
              −
            </button>
            <span className="w-7 text-center font-bold text-sm" aria-live="polite">{quantite}</span>
            <button
              type="button"
              onClick={() => setQuantite((q) => (stock !== null ? Math.min(stock, q + 1) : Math.min(99, q + 1)))}
              className="w-8 h-8 text-lg leading-none text-stone-300 hover:text-white disabled:opacity-30"
              disabled={stock !== null ? quantite >= stock : quantite >= 99}
              aria-label="Une de plus"
            >
              +
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={ajouter}
        disabled={doitChoisir || epuise}
        className={`btn-or w-full ${compact ? "px-3 py-2 text-xs" : ""}`}
      >
        {epuise ? "Épuisé" : doitChoisir ? "Choisissez une option" : "Ajouter au panier"}
      </button>

      <p
        role="status"
        className={`text-xs h-4 ${retour ? (retour.ok ? "text-emerald-400" : "text-red-400") : ""}`}
      >
        {retour?.texte}
      </p>
    </div>
  );
}

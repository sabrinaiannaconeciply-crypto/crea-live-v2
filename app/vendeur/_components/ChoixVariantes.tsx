"use client";

import { useState } from "react";

const PRESETS: Record<string, string[]> = {
  "Tailles S → XL": ["S", "M", "L", "XL"],
  "Tailles 36 → 44": ["36", "38", "40", "42", "44"],
};

type Props = { variantes: string[]; onChange: (v: string[]) => void };

/** Éditeur d'options (tailles, couleurs, parfums…) utilisé pour les articles ET les vidéos. */
export default function ChoixVariantes({ variantes, onChange }: Props) {
  const [nouvelle, setNouvelle] = useState("");

  const ajouter = () => {
    const v = nouvelle.trim();
    if (v && !variantes.includes(v)) onChange([...variantes, v]);
    setNouvelle("");
  };

  return (
    <div>
      <p className="label">Options (tailles, couleurs, parfums…)</p>
      {variantes.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {variantes.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => onChange(variantes.filter((x) => x !== v))}
              className="puce puce-active text-xs px-3 py-1"
              title="Retirer"
            >
              {v} ✕
            </button>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <input
          type="text"
          value={nouvelle}
          onChange={(e) => setNouvelle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              ajouter();
            }
          }}
          placeholder="Ex. : M, Rouge, Vanille…"
          className="champ"
        />
        <button type="button" onClick={ajouter} className="btn-discret whitespace-nowrap">
          + Ajouter
        </button>
      </div>
      <div className="flex flex-wrap gap-3 mt-2">
        {Object.keys(PRESETS).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => onChange(PRESETS[k])}
            className="text-xs text-stone-500 hover:text-yellow-400 underline underline-offset-2"
          >
            {k}
          </button>
        ))}
        {variantes.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-xs text-stone-500 hover:text-red-400 underline underline-offset-2"
          >
            Tout retirer
          </button>
        )}
      </div>
      <p className="text-xs text-stone-400 mt-2">Laissez vide si le produit n’a pas d’options.</p>
    </div>
  );
}

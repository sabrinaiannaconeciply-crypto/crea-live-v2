"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  getPanier,
  changerQuantite,
  retirerDuPanier,
  viderPanier,
  ArticlePanier,
} from "../../lib/panier";
import { formatPrix } from "../../lib/format";

export default function PanierPage() {
  const [panier, setPanier] = useState<ArticlePanier[]>([]);
  const [pret, setPret] = useState(false);
  const [paiement, setPaiement] = useState(false);
  const [erreur, setErreur] = useState("");
  const [statut, setStatut] = useState<"succes" | "annule" | null>(null);

  useEffect(() => {
    const maj = () => setPanier(getPanier());

    // Retour de Stripe : ?paiement=succes ou ?paiement=annule
    const p = new URLSearchParams(window.location.search).get("paiement");
    if (p === "succes") {
      viderPanier();
      setStatut("succes");
    } else if (p === "annule") {
      setStatut("annule");
    }

    maj();
    setPret(true);
    window.addEventListener("panierUpdate", maj);
    window.addEventListener("storage", maj);
    return () => {
      window.removeEventListener("panierUpdate", maj);
      window.removeEventListener("storage", maj);
    };
  }, []);

  const total = panier.reduce((t, a) => t + a.price_cents * a.quantite, 0);
  const nb = panier.reduce((t, a) => t + a.quantite, 0);

  const payer = async () => {
    setErreur("");
    setPaiement(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: panier.map((a) => ({
            id: a.id,
            source: a.source,
            variante: a.variante,
            quantite: a.quantite,
          })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      setErreur(data.error || "Impossible d’ouvrir le paiement pour le moment.");
    } catch {
      setErreur("Connexion impossible. Vérifiez votre réseau et réessayez.");
    }
    setPaiement(false);
  };

  return (
    <main className="conteneur py-16 max-w-5xl">
      <h1 className="titre-page mb-10">Mon panier</h1>

      {statut === "succes" && (
        <div className="alerte-ok mb-8">
          Merci pour votre commande ! Vous allez recevoir une confirmation par e-mail.
        </div>
      )}
      {statut === "annule" && (
        <div className="alerte-erreur mb-8">Paiement annulé. Votre panier est toujours là.</div>
      )}

      {!pret ? (
        <p className="text-stone-500">Chargement…</p>
      ) : panier.length === 0 ? (
        <div className="carte p-16 text-center">
          <p className="text-stone-400 text-lg mb-8">Votre panier est vide.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/boutique" className="btn-or">Voir la boutique</Link>
            <Link href="/live" className="btn-contour">Voir les vidéos</Link>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[1fr_340px] gap-8 items-start">
          <ul className="carte divide-y divide-stone-800">
            {panier.map((a) => (
              <li key={`${a.source}-${a.id}-${a.variante}`} className="p-5 flex gap-5 items-center">
                {a.image_url ? (
                  <img src={a.image_url} alt={a.title} className="w-20 h-20 object-cover rounded-xl border border-stone-800 flex-shrink-0" />
                ) : (
                  <div className="w-20 h-20 bg-stone-900 rounded-xl flex-shrink-0" />
                )}
                <div className="flex-grow min-w-0">
                  <p className="font-serif text-xl text-white truncate">{a.title}</p>
                  {a.variante && <p className="text-sm text-stone-400">Option : {a.variante}</p>}
                  <p className="text-amber-500 font-semibold mt-1">{formatPrix(a.price_cents)}</p>
                  <button
                    type="button"
                    onClick={() => retirerDuPanier(a.id, a.variante, a.source)}
                    className="btn-danger mt-2"
                  >
                    Retirer
                  </button>
                </div>
                <div className="flex items-center border border-stone-700 rounded-full">
                  <button
                    type="button"
                    aria-label="Diminuer"
                    onClick={() => changerQuantite(a.id, a.source, a.variante, a.quantite - 1)}
                    className="w-9 h-9 text-stone-300 hover:text-amber-500"
                  >
                    −
                  </button>
                  <span className="w-8 text-center">{a.quantite}</span>
                  <button
                    type="button"
                    aria-label="Augmenter"
                    disabled={typeof a.stock_max === "number" && a.quantite >= a.stock_max}
                    onClick={() => changerQuantite(a.id, a.source, a.variante, a.quantite + 1)}
                    className="w-9 h-9 text-stone-300 hover:text-amber-500 disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <aside className="carte p-6 lg:sticky lg:top-24">
            <h2 className="font-serif text-2xl text-amber-500 mb-5">Récapitulatif</h2>
            <div className="flex justify-between text-stone-300 mb-2">
              <span>{nb} article{nb > 1 ? "s" : ""}</span>
              <span>{formatPrix(total)}</span>
            </div>
            <div className="flex justify-between text-stone-500 text-sm mb-5">
              <span>Livraison</span>
              <span>calculée au paiement</span>
            </div>
            <div className="flex justify-between text-xl font-semibold border-t border-stone-800 pt-4 mb-6">
              <span>Total</span>
              <span className="text-amber-500">{formatPrix(total)}</span>
            </div>
            {erreur && <div className="alerte-erreur mb-4">{erreur}</div>}
            <button type="button" onClick={payer} disabled={paiement} className="btn-or w-full">
              {paiement ? "Ouverture du paiement…" : "Passer au paiement"}
            </button>
            <p className="text-xs text-stone-500 text-center mt-3">Paiement sécurisé par Stripe · Carte & Bancontact</p>
            <button type="button" onClick={viderPanier} className="btn-danger w-full mt-5">
              Vider le panier
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}

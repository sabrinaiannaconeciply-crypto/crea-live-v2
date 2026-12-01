"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  getPanier,
  changerQuantite,
  retirerDuPanier,
  viderPanier,
  retirerVendeur,
  ArticlePanier,
} from "../../lib/panier";
import { formatPrix } from "../../lib/format";
import { supabase } from "../../lib/supabase";
import {
  infosLivraison,
  prixLivraison,
  InfosLivraison,
  ModeLivraison,
  LIBELLES_LIVRAISON,
} from "../../lib/livraison";

type Groupe = { sellerId: string; nom: string; articles: ArticlePanier[]; livraison: InfosLivraison };

export default function PanierPage() {
  const [panier, setPanier] = useState<ArticlePanier[]>([]);
  const [shops, setShops] = useState<Record<string, any>>({});
  const [modes, setModes] = useState<Record<string, ModeLivraison>>({});
  const [pret, setPret] = useState(false);
  const [paiement, setPaiement] = useState<string | null>(null);
  const [actifs, setActifs] = useState<Record<string, boolean>>({});
  const [erreur, setErreur] = useState("");
  const [statut, setStatut] = useState<"succes" | "annule" | null>(null);

  useEffect(() => {
    const maj = () => setPanier(getPanier());

    // Retour de Stripe : ?paiement=succes ou ?paiement=annule
    const p = new URLSearchParams(window.location.search).get("paiement");
    if (p === "succes") {
      const v = new URLSearchParams(window.location.search).get("vendeur");
      if (v) retirerVendeur(v);
      else viderPanier();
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

  // Charge les réglages de livraison des créateurs présents dans le panier
  const idsVendeurs = Array.from(new Set(panier.map((a) => a.seller_id || ""))).filter(Boolean);
  const cleIds = idsVendeurs.sort().join(",");
  useEffect(() => {
    if (!cleIds) return;
    supabase
      .from("shops")
      .select("*")
      .in("id", cleIds.split(","))
      .then(({ data }) => {
        const res: Record<string, any> = {};
        (data || []).forEach((s: any) => (res[String(s.id)] = s));
        setShops(res);
      });
    // Seuls les créateurs dont l'identité est vérifiée par Stripe peuvent encaisser
    supabase
      .from("paiements_vendeurs")
      .select("seller_id, paiements_actifs")
      .in("seller_id", cleIds.split(","))
      .then(({ data }) => {
        const res: Record<string, boolean> = {};
        (data || []).forEach((r: any) => (res[String(r.seller_id)] = !!r.paiements_actifs));
        setActifs(res);
      });
  }, [cleIds]);

  // Regroupe les articles par créateur
  const groupes: Groupe[] = [];
  panier.forEach((a) => {
    const id = a.seller_id || "";
    let g = groupes.find((x) => x.sellerId === id);
    if (!g) {
      g = { sellerId: id, nom: shops[id]?.name || "Avenue des Créateurs", articles: [], livraison: infosLivraison(shops[id]) };
      groupes.push(g);
    }
    g.articles.push(a);
  });

  const modeDe = (g: Groupe): ModeLivraison => {
    const m = modes[g.sellerId] || "point";
    return m === "retrait" && !g.livraison.retrait ? "point" : m;
  };

  const sousTotal = panier.reduce((t, a) => t + a.price_cents * a.quantite, 0);
  const portGroupe = (g: Groupe, m: ModeLivraison) =>
    m === "retrait"
      ? 0
      : prixLivraison(g.livraison, m) + g.articles.reduce((t, a) => t + (a.supplement_port || 0) * a.quantite, 0);
  const port = groupes.reduce((t, g) => t + portGroupe(g, modeDe(g)), 0);
  const total = sousTotal + port;
  const nb = panier.reduce((t, a) => t + a.quantite, 0);

  // Un paiement par créateur : l'argent va directement chez lui
  const payer = async (g: Groupe) => {
    setErreur("");
    setPaiement(g.sellerId);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendeur: g.sellerId,
          items: g.articles.map((a) => ({ id: a.id, source: a.source, variante: a.variante, quantite: a.quantite })),
          livraisons: { [g.sellerId]: modeDe(g) },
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
    setPaiement(null);
  };

  return (
    <main className="conteneur py-14 max-w-5xl">
      <h1 className="titre-page mb-10">Mon panier</h1>

      {statut === "succes" && (
        <div className="alerte-ok mb-8">
          Merci pour votre commande ! Le créateur prépare votre colis, vous recevrez le numéro de suivi dès l’envoi.
        </div>
      )}
      {statut === "annule" && <div className="alerte-erreur mb-8">Paiement annulé. Votre panier est toujours là.</div>}

      {!pret ? (
        <p className="text-stone-400">Chargement…</p>
      ) : panier.length === 0 ? (
        <div className="carte p-14 text-center">
          <p className="text-stone-300 text-lg mb-8">Votre panier est vide.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/boutique" className="btn-or">Voir la boutique</Link>
            <Link href="/live" className="btn-contour">Voir les vidéos</Link>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[1fr_340px] gap-8 items-start">
          <div className="space-y-6">
            {groupes.map((g) => {
              const mode = modeDe(g);
              const options: ModeLivraison[] = g.livraison.retrait ? ["point", "domicile", "retrait"] : ["point", "domicile"];
              return (
                <section key={g.sellerId || "avenue"} className="carte overflow-hidden">
                  <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between gap-3">
                    <p className="text-sm">
                      Vendu par{" "}
                      {g.sellerId ? (
                        <Link href={`/createur/${g.sellerId}`} className="font-bold text-cyan-400 hover:text-cyan-300">{g.nom}</Link>
                      ) : (
                        <span className="font-bold">{g.nom}</span>
                      )}
                      {g.sellerId && shops[g.sellerId]?.statut_vendeur && (
                        <span className="text-stone-400">
                          {" "}
                          · {shops[g.sellerId].statut_vendeur === "professionnel" ? "vendeur professionnel" : "vendeur particulier"}
                        </span>
                      )}
                    </p>
                  </div>
                  <ul className="divide-y divide-white/10">
                    {g.articles.map((a) => (
                      <li key={`${a.source}-${a.id}-${a.variante}`} className="p-4 md:p-5 flex gap-4 items-center">
                        {a.image_url ? (
                          <img src={a.image_url} alt={a.title} className="w-16 h-16 md:w-20 md:h-20 object-cover rounded-lg border border-white/10 flex-shrink-0" />
                        ) : (
                          <div className="w-16 h-16 md:w-20 md:h-20 bg-white/5 rounded-lg flex-shrink-0" />
                        )}
                        <div className="flex-grow min-w-0">
                          <p className="font-bold truncate">{a.title}</p>
                          {a.variante && <p className="text-sm text-stone-400">Option : {a.variante}</p>}
                          <p className="font-bold mt-0.5">{formatPrix(a.price_cents)}</p>
                          <button type="button" onClick={() => retirerDuPanier(a.id, a.variante, a.source)} className="btn-danger mt-1">
                            Retirer
                          </button>
                        </div>
                        <div className="flex items-center border border-white/20 rounded-full">
                          <button type="button" aria-label="Diminuer" onClick={() => changerQuantite(a.id, a.source, a.variante, a.quantite - 1)} className="w-9 h-9 text-stone-300 hover:text-cyan-400">−</button>
                          <span className="w-7 text-center">{a.quantite}</span>
                          <button
                            type="button"
                            aria-label="Augmenter"
                            disabled={typeof a.stock_max === "number" && a.quantite >= a.stock_max}
                            onClick={() => changerQuantite(a.id, a.source, a.variante, a.quantite + 1)}
                            className="w-9 h-9 text-stone-300 hover:text-cyan-400 disabled:opacity-30"
                          >
                            +
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <fieldset className="px-5 py-4 border-t border-white/10 bg-black/20">
                    <legend className="sr-only">Livraison pour {g.nom}</legend>
                    <p className="text-xs font-bold uppercase tracking-[0.15em] text-stone-400 mb-2">Livraison</p>
                    <div className="space-y-2">
                      {options.map((m) => (
                        <label key={m} className="flex items-center justify-between gap-3 text-sm cursor-pointer">
                          <span className="flex items-center gap-2.5">
                            <input
                              type="radio"
                              name={`livraison-${g.sellerId || "avenue"}`}
                              checked={mode === m}
                              onChange={() => setModes({ ...modes, [g.sellerId]: m })}
                              className="accent-cyan-400"
                            />
                            {LIBELLES_LIVRAISON[m]}
                          </span>
                          <span className="font-semibold">{m === "retrait" ? "Gratuit" : formatPrix(portGroupe(g, m))}</span>
                        </label>
                      ))}
                    </div>
                    {mode === "retrait" && g.livraison.adresseBoutique && (
                      <p className="text-xs text-stone-400 mt-2">À retirer : {g.livraison.adresseBoutique}</p>
                    )}
                  </fieldset>
                  <div className="px-5 py-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <p className="font-bold">
                      Total {g.nom} :{" "}
                      <span className="text-cyan-400">
                        {formatPrix(g.articles.reduce((t, a) => t + a.price_cents * a.quantite, 0) + portGroupe(g, mode))}
                      </span>
                    </p>
                    {g.sellerId && actifs[g.sellerId] ? (
                      <button type="button" onClick={() => payer(g)} disabled={!!paiement} className="btn-or">
                        {paiement === g.sellerId ? "Ouverture du paiement…" : groupes.length > 1 ? `Payer ${g.nom}` : "Passer au paiement"}
                      </button>
                    ) : (
                      <p className="text-sm text-stone-400">Ce créateur n’a pas encore activé ses paiements.</p>
                    )}
                  </div>
                </section>
              );
            })}
          </div>

          <aside className="carte p-6 lg:sticky lg:top-24">
            <h2 className="font-serif uppercase text-2xl mb-5">Récapitulatif</h2>
            <div className="flex justify-between text-stone-300 mb-2">
              <span>{nb} article{nb > 1 ? "s" : ""}</span>
              <span>{formatPrix(sousTotal)}</span>
            </div>
            <div className="flex justify-between text-stone-300 mb-5">
              <span>Livraison{groupes.length > 1 ? ` (${groupes.length} créateurs)` : ""}</span>
              <span>{port === 0 ? "Gratuit" : formatPrix(port)}</span>
            </div>
            <div className="flex justify-between text-xl font-bold border-t border-white/10 pt-4 mb-6">
              <span>Total</span>
              <span className="text-cyan-400">{formatPrix(total)}</span>
            </div>
            {erreur && <div className="alerte-erreur mb-4">{erreur}</div>}
            {groupes.length > 1 ? (
              <p className="text-sm text-stone-300 mb-2">
                Tu achètes chez {groupes.length} créateurs : tu paies chacun séparément, avec le bouton sous sa boutique. Chacun
                t’envoie son colis.
              </p>
            ) : (
              groupes[0] &&
              (groupes[0].sellerId && actifs[groupes[0].sellerId] ? (
                <button type="button" onClick={() => payer(groupes[0])} disabled={!!paiement} className="btn-or w-full">
                  {paiement ? "Ouverture du paiement…" : "Passer au paiement"}
                </button>
              ) : (
                <p className="text-sm text-stone-400">Ce créateur n’a pas encore activé ses paiements.</p>
              ))
            )}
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

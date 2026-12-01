"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

const MOTIFS = [
  "Copie de marque / contrefaçon",
  "Article interdit (nourriture, arme, produit dangereux…)",
  "Ce n’est pas une création du vendeur (revente)",
  "Arnaque / commande jamais reçue",
  "Le créateur demande un paiement hors du site",
  "Contenu choquant",
  "Autre",
];

type Props = { cibleType: "article" | "video" | "createur"; cibleId: string; libelle?: string; className?: string };

/** Petit bouton « Signaler » + fenêtre de signalement (enregistré dans la table signalements). */
export default function BoutonSignaler({ cibleType, cibleId, libelle = "Signaler", className }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const [motif, setMotif] = useState(MOTIFS[0]);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [etat, setEtat] = useState<"" | "envoi" | "ok" | "erreur">("");
  const [monte, setMonte] = useState(false);
  useEffect(() => setMonte(true), []);

  const envoyer = async (e: React.FormEvent) => {
    e.preventDefault();
    setEtat("envoi");
    const res = await fetch("/api/signalement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cible_type: cibleType,
        cible_id: cibleId,
        motif,
        message: message.trim(),
        email: email.trim(),
        page: window.location.pathname,
      }),
    }).catch(() => null);
    setEtat(res?.ok ? "ok" : "erreur");
  };

  const fermer = () => {
    setOuvert(false);
    setEtat("");
    setMessage("");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOuvert(true)}
        className={className || "text-xs text-stone-500 hover:text-red-400 underline underline-offset-2"}
      >
        ⚑ {libelle}
      </button>

      {ouvert && monte && createPortal(
        // Affichée au-dessus de toute la page (et pas coincée dans la carte de l'article)
        <div className="fixed inset-0 z-[100] bg-black/75 flex items-center justify-center p-4 text-left" onClick={fermer}>
          <div className="carte w-full max-w-md p-6 space-y-4" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            {etat === "ok" ? (
              <>
                <h2 className="font-serif text-2xl text-white">Merci 🙏</h2>
                <p className="text-stone-300 text-sm">Ton signalement a bien été envoyé. Nous allons le vérifier rapidement.</p>
                <button type="button" onClick={fermer} className="btn-or w-full">Fermer</button>
              </>
            ) : (
              <form onSubmit={envoyer} className="space-y-4">
                <h2 className="font-serif text-2xl text-white">Signaler un problème</h2>
                <div>
                  <label htmlFor="sig-motif" className="label">Motif</label>
                  <select id="sig-motif" value={motif} onChange={(e) => setMotif(e.target.value)} className="champ">
                    {MOTIFS.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="sig-msg" className="label">Explique en quelques mots (facultatif)</label>
                  <textarea id="sig-msg" value={message} onChange={(e) => setMessage(e.target.value)} rows={3} maxLength={1000} className="champ" />
                </div>
                <div>
                  <label htmlFor="sig-mail" className="label">Ton e-mail, si tu veux une réponse (facultatif)</label>
                  <input id="sig-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="champ" />
                </div>
                {etat === "erreur" && <div className="alerte-erreur">Envoi impossible pour le moment. Réessaie plus tard.</div>}
                <div className="flex gap-3">
                  <button type="button" onClick={fermer} className="btn-contour flex-1">Annuler</button>
                  <button type="submit" disabled={etat === "envoi"} className="btn-or flex-1">
                    {etat === "envoi" ? "Envoi…" : "Envoyer"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

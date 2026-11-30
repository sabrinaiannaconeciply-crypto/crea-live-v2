"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

export type EtatPaiements = "aucun" | "incomplet" | "verification" | "actif" | "non_configure";

async function appeler(chemin: string) {
  const { data } = await supabase.auth.getSession();
  const res = await fetch(chemin, {
    method: "POST",
    headers: { Authorization: `Bearer ${data.session?.access_token || ""}` },
  });
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok, json };
}

type Props = { etat: EtatPaiements; onChange: (e: EtatPaiements) => void };

/** Onglet « Paiements » : activer Stripe, vérifier son identité, voir les règles. */
export default function MesPaiements({ etat, onChange }: Props) {
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");
  const [retour, setRetour] = useState(false);

  // Retour depuis Stripe : on relit l'état du compte
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("stripe");
    if (!s) return;
    setRetour(s === "retour");
    appeler("/api/paiements/statut").then(({ ok, json }) => {
      if (ok && json.etat) onChange(json.etat);
    });
    window.history.replaceState(null, "", "/vendeur?onglet=paiements");
  }, [onChange]);

  const activer = async () => {
    setErreur("");
    setEnvoi(true);
    const { ok, json } = await appeler("/api/paiements/activer");
    if (ok && json.url) {
      window.location.href = json.url;
      return;
    }
    setErreur(json.error || "Impossible de joindre Stripe pour le moment.");
    setEnvoi(false);
  };

  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
      <section className="carte p-6 md:p-8 space-y-5">
        <p className="surtitre">Recevoir mes paiements</p>

        {etat === "actif" ? (
          <>
            <h2 className="font-serif text-3xl text-white">Paiements activés ✓</h2>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-emerald-300 border border-emerald-400/60 rounded-full px-3 py-1">✓ Identité vérifiée</p>
            <p className="text-stone-300">
              Tes clients peuvent acheter tes créations. L’argent arrive directement sur ton compte Stripe, puis sur ton compte
              bancaire.
            </p>
            <a href="https://dashboard.stripe.com" target="_blank" rel="noopener noreferrer" className="btn-contour inline-block">
              Ouvrir mon tableau de bord Stripe
            </a>
          </>
        ) : etat === "verification" ? (
          <>
            <h2 className="font-serif text-3xl text-white">Vérification en cours…</h2>
            <p className="text-stone-300">
              Stripe vérifie ton identité. Ça prend en général quelques minutes, parfois 1 à 2 jours. Si Stripe te demande
              un document, tu peux reprendre ici.
            </p>
            <button type="button" onClick={activer} disabled={envoi} className="btn-contour">
              {envoi ? "Ouverture de Stripe…" : "Reprendre ma vérification"}
            </button>
          </>
        ) : (
          <>
            <h2 className="font-serif text-3xl text-white">Active tes paiements</h2>
            <p className="text-stone-300">
              Pour vendre, Stripe (le service de paiement) doit vérifier ton identité et connaître ton compte bancaire.
              C’est gratuit et ça prend environ 10 minutes. Prépare ta <strong>carte d’identité</strong> et ton{" "}
              <strong>IBAN</strong>.
            </p>
            {etat === "incomplet" && (
              <div className="alerte-erreur">Ton inscription chez Stripe n’est pas terminée. Reprends là où tu t’es arrêtée.</div>
            )}
            {etat === "non_configure" && (
              <div className="alerte-erreur">Les paiements ne sont pas encore ouverts sur le site. Reviens très bientôt !</div>
            )}
            <button type="button" onClick={activer} disabled={envoi || etat === "non_configure"} className="btn-or">
              {envoi ? "Ouverture de Stripe…" : etat === "incomplet" ? "Terminer mon inscription Stripe" : "Activer mes paiements"}
            </button>
            <p className="text-xs text-stone-500">
              Tu vas être redirigée vers Stripe, puis ramenée ici automatiquement. Tes documents sont vus uniquement par
              Stripe, jamais par Avenue des Créateurs.
            </p>
          </>
        )}

        {retour && etat !== "actif" && etat !== "verification" && (
          <p className="text-sm text-stone-400">Tu es revenue de Stripe. Si tu n’as pas tout rempli, clique sur le bouton ci-dessus.</p>
        )}
        {erreur && <div className="alerte-erreur">{erreur}</div>}
      </section>

      <aside className="carte p-6 space-y-3 text-sm text-stone-300">
        <h3 className="font-serif text-xl text-white">Les règles, simplement</h3>
        <p>✦ <strong>5 % de commission</strong> sur le prix de tes articles. Rien sur les frais de port.</p>
        <p>✦ Les frais de Stripe (environ 1,5 % + 0,25 € par paiement en Europe) sont retenus par Stripe sur chaque vente.</p>
        <p>✦ Tu es le vendeur : tu gères tes remboursements et les éventuels litiges, depuis ton compte Stripe.</p>
        <p>
          ✦ <strong>Expédie dans les 5 jours ouvrables</strong> et ajoute le numéro de suivi dans « Ventes ». Sans numéro de
          suivi, le client est <strong>remboursé automatiquement</strong>.
        </p>
      </aside>
    </div>
  );
}

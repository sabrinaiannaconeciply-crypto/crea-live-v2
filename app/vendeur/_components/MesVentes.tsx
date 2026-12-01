"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../../lib/supabase";
import { formatPrix, formatDate } from "../../../lib/format";
import { dateLimiteExpedition, LIBELLES_LIVRAISON, ModeLivraison } from "../../../lib/livraison";
import { TRANSPORTEURS, nomTransporteur } from "../../../lib/transporteurs";

type Commande = {
  orderId: string;
  date: string;
  lignes: any[];
  livraison: ModeLivraison | null;
  nom: string | null;
  adresse: any;
  email: string | null;
  suivi: string | null;
  transporteur: string | null;
  expedieLe: string | null;
  rembourseLe: string | null;
};

const formatAdresse = (nom: string | null, a: any) =>
  [nom, a?.line1, a?.line2, [a?.postal_code, a?.city].filter(Boolean).join(" "), a?.country === "BE" ? "Belgique" : a?.country]
    .filter(Boolean)
    .join("\n");

/** Les commandes du créateur + la fiche d'expédition (table order_items, remplie par le webhook Stripe). */
export default function MesVentes({ userId }: { userId: string }) {
  const [ventes, setVentes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [indispo, setIndispo] = useState(false);

  const charger = async () => {
    const { data, error } = await supabase
      .from("order_items")
      .select("*")
      .eq("seller_id", userId)
      .order("created_at", { ascending: false });
    if (error) setIndispo(true);
    setVentes(data || []);
    setLoading(false);
  };

  useEffect(() => {
    charger();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // Regroupe les lignes par commande
  const commandes: Commande[] = [];
  ventes.forEach((v) => {
    const id = String(v.order_id || v.id);
    let c = commandes.find((x) => x.orderId === id);
    if (!c) {
      c = {
        orderId: id,
        date: v.created_at,
        lignes: [],
        livraison: v.livraison || null,
        nom: v.shipping_name,
        adresse: v.shipping_address,
        email: v.buyer_email,
        suivi: v.tracking_number || null,
        transporteur: v.transporteur || null,
        expedieLe: v.shipped_at || null,
        rembourseLe: v.rembourse_le || null,
      };
      commandes.push(c);
    }
    c.lignes.push(v);
  });

  const articles = ventes.filter((v) => v.source !== "livraison");
  const chiffre = articles.reduce((t, v) => t + (v.unit_price_cents || 0) * (v.quantity || 1), 0);
  const aExpedier = commandes.filter((c) => !c.expedieLe && !c.rembourseLe && c.livraison !== "retrait").length;

  if (loading) return <p className="text-stone-400">Chargement…</p>;

  return (
    <div>
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <div className="carte p-5">
          <p className="text-sm text-stone-400">Chiffre d’affaires (articles)</p>
          <p className="font-serif text-3xl text-cyan-400 mt-1">{formatPrix(chiffre)}</p>
        </div>
        <div className="carte p-5">
          <p className="text-sm text-stone-400">Commandes</p>
          <p className="font-serif text-3xl mt-1">{commandes.length}</p>
        </div>
        <div className="carte p-5">
          <p className="text-sm text-stone-400">À expédier</p>
          <p className={`font-serif text-3xl mt-1 ${aExpedier > 0 ? "text-pink-400" : ""}`}>{aExpedier}</p>
        </div>
      </div>

      {commandes.length > 0 && (
        <p className="text-sm text-cyan-400 mb-4">
          {commandes.length === 1 ? "Ta première vente, félicitations ! 🎉" : "Bravo pour tes ventes, continue comme ça ✨"}
        </p>
      )}

      {indispo || commandes.length === 0 ? (
        <div className="carte p-12 text-center text-stone-400">
          {indispo
            ? "Le suivi des ventes s’activera avec le paiement en ligne."
            : "Aucune vente pour le moment. Partage ta page créateur pour te faire connaître !"}
        </div>
      ) : (
        <div className="space-y-4">
          {commandes.map((c) => (
            <FicheExpedition key={c.orderId} c={c} onExpedie={charger} />
          ))}
        </div>
      )}
    </div>
  );
}

function FicheExpedition({ c, onExpedie }: { c: Commande; onExpedie: () => void }) {
  const [transporteur, setTransporteur] = useState(c.transporteur || "bpost");
  const [numero, setNumero] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [copie, setCopie] = useState(false);
  const [erreur, setErreur] = useState("");

  const adresse = formatAdresse(c.nom, c.adresse);
  const limite = dateLimiteExpedition(c.date);
  const enRetard = !c.expedieLe && c.livraison !== "retrait" && new Date() > limite;
  const lienTransporteur = TRANSPORTEURS.find((t) => t.id === transporteur)?.url;

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(adresse);
      setCopie(true);
      setTimeout(() => setCopie(false), 2000);
    } catch {
      window.prompt("Copie l’adresse :", adresse);
    }
  };

  const marquerExpedie = async () => {
    setErreur("");
    if (c.livraison !== "retrait" && numero.trim().length < 6) {
      setErreur("Indique le numéro de suivi du colis.");
      return;
    }
    setEnvoi(true);
    const { error } = await supabase.rpc("marquer_expedie", {
      p_order: c.orderId,
      p_numero: c.livraison === "retrait" ? "RETRAIT" : numero.trim(),
      p_transporteur: c.livraison === "retrait" ? "retrait" : transporteur,
    });
    setEnvoi(false);
    if (error) {
      setErreur("Enregistrement impossible : " + error.message);
      return;
    }
    // Prévient le client par e-mail (numéro de suivi)
    const { data: s } = await supabase.auth.getSession();
    fetch("/api/expedition", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${s.session?.access_token || ""}` },
      body: JSON.stringify({ order: c.orderId }),
    }).catch(() => {});
    onExpedie();
  };

  return (
    <div className={`carte p-5 ${enRetard ? "border-red-500/60" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-stone-400">Commande du {formatDate(c.date)}</p>
          <ul className="mt-1 space-y-0.5">
            {c.lignes
              .filter((l) => l.source !== "livraison")
              .map((l) => (
                <li key={l.id} className="text-sm">
                  <span className="font-semibold">{l.title}</span> <span className="text-stone-400">× {l.quantity}</span>{" "}
                  <span className="text-stone-300">· {formatPrix((l.unit_price_cents || 0) * (l.quantity || 1))}</span>
                </li>
              ))}
          </ul>
          {c.livraison && <p className="text-xs text-stone-400 mt-1">Livraison : {LIBELLES_LIVRAISON[c.livraison]}</p>}
        </div>
        {c.rembourseLe ? (
          <span className="text-xs font-bold uppercase tracking-wide bg-red-950/70 text-red-300 border border-red-800 rounded-full px-3 py-1">
            Remboursée (pas de suivi à temps)
          </span>
        ) : c.expedieLe ? (
          <span className="text-xs font-bold uppercase tracking-wide bg-emerald-950/70 text-emerald-300 border border-emerald-800 rounded-full px-3 py-1">
            {c.livraison === "retrait" ? "Remise au client ✓" : "Expédiée ✓"}
          </span>
        ) : (
          <span className={`text-xs font-bold uppercase tracking-wide rounded-full px-3 py-1 border ${enRetard ? "bg-red-950/70 text-red-300 border-red-800" : "bg-pink-950/60 text-pink-300 border-pink-800"}`}>
            {enRetard ? "En retard" : c.livraison === "retrait" ? "À remettre" : `À expédier avant le ${formatDate(limite.toISOString())}`}
          </span>
        )}
      </div>

      {c.rembourseLe ? (
        <p className="text-sm text-stone-400 mt-3">
          Aucun numéro de suivi n’a été ajouté dans les 5 jours ouvrables : le client a été remboursé automatiquement. N’envoie pas ce colis.
        </p>
      ) : c.expedieLe ? (
        c.suivi && c.suivi !== "RETRAIT" && (
          <p className="text-sm text-stone-300 mt-3">
            Suivi {nomTransporteur(c.transporteur)} : <span className="font-mono">{c.suivi}</span>
          </p>
        )
      ) : (
        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <div className="bg-black/30 rounded-lg p-4">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-stone-400 mb-2">
              {c.livraison === "retrait" ? "Client" : "Adresse d’envoi"}
            </p>
            <p className="text-sm whitespace-pre-line">{adresse || "—"}</p>
            {c.email && <p className="text-xs text-stone-400 mt-1">{c.email}</p>}
            {c.livraison !== "retrait" && (
              <button type="button" onClick={copier} className="btn-discret mt-3">
                {copie ? "Adresse copiée ✓" : "Copier l’adresse"}
              </button>
            )}
          </div>
          <div className="space-y-3">
            {c.livraison !== "retrait" && (
              <>
                <div>
                  <label className="label" htmlFor={`t-${c.orderId}`}>1. Crée ton étiquette chez</label>
                  <div className="flex gap-2">
                    <select id={`t-${c.orderId}`} value={transporteur} onChange={(e) => setTransporteur(e.target.value)} className="champ">
                      {TRANSPORTEURS.map((t) => <option key={t.id} value={t.id}>{t.nom}</option>)}
                    </select>
                    {lienTransporteur && (
                      <a href={lienTransporteur} target="_blank" rel="noopener noreferrer" className="btn-or px-4 py-2 text-xs whitespace-nowrap">
                        Ouvrir →
                      </a>
                    )}
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor={`n-${c.orderId}`}>2. Colle le numéro de suivi</label>
                  <input id={`n-${c.orderId}`} type="text" value={numero} onChange={(e) => setNumero(e.target.value)} className="champ font-mono" placeholder="Ex. 3232…" />
                </div>
              </>
            )}
            {erreur && <div className="alerte-erreur">{erreur}</div>}
            <button type="button" onClick={marquerExpedie} disabled={envoi} className="btn-violet w-full py-2.5 text-sm">
              {envoi ? "Enregistrement…" : c.livraison === "retrait" ? "Commande remise au client" : "3. Marquer comme expédiée"}
            </button>
            <p className="text-xs text-stone-500">
              {c.livraison === "retrait"
                ? "Clique quand le client est venu chercher sa commande."
                : "Sans numéro de suivi dans les 5 jours ouvrables, la commande est remboursée au client."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

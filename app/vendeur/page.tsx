"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { chargerProfil, chargerBoutique, Boutique, Profil } from "../../lib/compte";
import Parcours, { Onglet } from "./_components/Parcours";
import FicheBoutique from "./_components/FicheBoutique";
import MesArticles from "./_components/MesArticles";
import MesVideos from "./_components/MesVideos";
import MesVentes from "./_components/MesVentes";
import MesPaiements, { EtatPaiements } from "./_components/MesPaiements";
import BoutonPartager from "../components/BoutonPartager";

export default function VendeurPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [profil, setProfil] = useState<Profil | null>(null);
  const [boutique, setBoutique] = useState<Boutique | null>(null);
  const [articles, setArticles] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [onglet, setOnglet] = useState<Onglet>("articles");
  const [paiements, setPaiements] = useState<EtatPaiements>("aucun");
  const refOnglets = useRef<HTMLDivElement>(null);
  // Depuis le parcours : ouvre l'onglet ET fait défiler la page jusqu'à lui
  const allerA = (o: Onglet) => {
    setOnglet(o);
    setTimeout(() => refOnglets.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  // Pour « Devenir créateur »
  const [nomBoutique, setNomBoutique] = useState("");
  const [activation, setActivation] = useState(false);
  const [erreur, setErreur] = useState("");
  const [charte, setCharte] = useState(false);
  const [bienvenue, setBienvenue] = useState(false);

  const chargerProduits = useCallback(async (uid: string) => {
    const [a, v] = await Promise.all([
      supabase.from("articles").select("*").eq("seller_id", uid).order("created_at", { ascending: false }),
      supabase.from("live_stock").select("*").eq("seller_id", uid).order("created_at", { ascending: false }),
    ]);
    setArticles(a.data || []);
    setVideos(v.data || []);
  }, []);

  const chargerTout = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/connexion?redirect=/vendeur");
      return;
    }
    setUserId(user.id);
    const [p, b] = await Promise.all([chargerProfil(user), chargerBoutique(user.id)]);
    setProfil(p);
    setBoutique(b);
    if (!b && user.user_metadata?.shop_name) setNomBoutique(user.user_metadata.shop_name);
    if (p?.role === "vendeur") {
      await chargerProduits(user.id);
      const { data: pv } = await supabase
        .from("paiements_vendeurs")
        .select("paiements_actifs, infos_envoyees")
        .eq("seller_id", user.id)
        .maybeSingle();
      setPaiements(!pv ? "aucun" : pv.paiements_actifs ? "actif" : pv.infos_envoyees ? "verification" : "incomplet");
    }
    setLoading(false);
  }, [router, chargerProduits]);

  useEffect(() => {
    chargerTout();
  }, [chargerTout]);

  // Lien direct vers un onglet : /vendeur?onglet=boutique
  useEffect(() => {
    const o = new URLSearchParams(window.location.search).get("onglet");
    if (o === "boutique" || o === "articles" || o === "videos" || o === "ventes" || o === "paiements") setOnglet(o);
  }, []);

  /** Transforme un compte acheteur en compte créateur. */
  const devenirCreateur = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setErreur("");
    if (nomBoutique.trim().length < 2) {
      setErreur("Donnez un nom à votre boutique.");
      return;
    }
    if (!charte) {
      setErreur("Merci d’accepter la charte des créateurs.");
      return;
    }
    setActivation(true);
    const { error: e1 } = await supabase.from("profiles").update({ role: "vendeur" }).eq("id", userId);
    const { error: e2 } = e1
      ? { error: e1 }
      : await supabase
          .from("shops")
          .upsert({ id: userId, name: nomBoutique.trim(), charte_acceptee_le: new Date().toISOString() }, { onConflict: "id" });
    setActivation(false);
    if (e2) {
      setErreur("Activation impossible : " + e2.message);
      return;
    }
    window.dispatchEvent(new Event("profilUpdate"));
    setBienvenue(true);
    setTimeout(() => setBienvenue(false), 8000);
    setOnglet("boutique");
    chargerTout();
  };

  if (loading) {
    return <p className="text-stone-500 text-center py-24">Chargement de votre espace…</p>;
  }

  // ——— Compte acheteur, ou créateur sans boutique : écran d'activation ———
  if (profil?.role !== "vendeur" || !boutique) {
    return (
      <main className="conteneur py-20 flex justify-center">
        <form onSubmit={devenirCreateur} className="carte w-full max-w-lg p-8 md:p-10 space-y-5">
          <p className="surtitre">Espace créateur</p>
          <h1 className="font-serif text-4xl text-white">Ouvrez votre boutique</h1>
          <ul className="text-stone-400 space-y-2 text-sm">
            <li>✦ Votre page créateur publique, avec logo et présentation</li>
            <li>✦ Jusqu’à 15 articles en boutique</li>
            <li>✦ Des vidéos shoppables en illimité</li>
            <li>✦ Aucun abonnement : une petite commission par vente uniquement</li>
          </ul>
          {erreur && <div className="alerte-erreur">{erreur}</div>}
          <div>
            <label htmlFor="nomBoutique" className="label">Nom de votre boutique</label>
            <input id="nomBoutique" type="text" maxLength={60} value={nomBoutique} onChange={(e) => setNomBoutique(e.target.value)} className="champ" placeholder="Ex. : Les Bougies de Léa" />
          </div>
          <label className="flex items-start gap-3 text-sm text-stone-400 cursor-pointer">
            <input type="checkbox" checked={charte} onChange={(e) => setCharte(e.target.checked)} className="mt-1 accent-cyan-400" />
            <span>
              J’accepte la{" "}
              <a href="/charte" target="_blank" className="underline hover:text-cyan-400">charte des créateurs</a> et les{" "}
              <a href="/conditions" target="_blank" className="underline hover:text-cyan-400">conditions générales</a> : je vends
              mes propres créations, sans copies de marques, sans nourriture ni objets dangereux, et j’accepte la commission de 5 %.
            </span>
          </label>
          <button type="submit" disabled={activation} className="btn-or w-full">
            {activation ? "Activation…" : "Activer mon espace créateur"}
          </button>
        </form>
      </main>
    );
  }

  const ONGLETS: { id: Onglet; label: string; icone: string; aide: string }[] = [
    { id: "articles", label: "Mes articles", icone: "🛍️", aide: `${articles.length} sur 15 · ajouter, modifier` },
    { id: "videos", label: "Mes vidéos", icone: "🎥", aide: `${videos.length} vidéo${videos.length > 1 ? "s" : ""} · se filmer` },
    { id: "ventes", label: "Mes ventes", icone: "📦", aide: "Commandes à expédier" },
    { id: "boutique", label: "Ma vitrine", icone: "🏪", aide: "Logo, photo, infos, livraison" },
    { id: "paiements", label: "Paiements", icone: "💳", aide: paiements === "actif" ? "✓ Activés" : "À activer" },
  ];

  return (
    <main className="conteneur py-14">
      <div className="flex flex-wrap items-center justify-between gap-5 mb-10">
        <div className="flex items-center gap-5">
          {boutique.logo_url ? (
            <img src={boutique.logo_url} alt="" className="w-16 h-16 rounded-full object-cover border border-cyan-400" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-white/5 border border-white/20 flex items-center justify-center font-serif text-2xl text-white">
              {boutique.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="surtitre">Ma boutique</p>
            <h1 className="font-serif text-4xl text-white">{boutique.name}</h1>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={`/createur/${userId}`} className="btn-contour py-2.5">Voir ma page publique</Link>
          <BoutonPartager url={typeof window !== "undefined" ? `${window.location.origin}/createur/${userId}` : undefined} titre={boutique.name} libelle="Partager ma page" />
          <Link href="/profil" className="btn-discret">Mon compte</Link>
        </div>
      </div>

      {bienvenue && (
        <div className="alerte-ok mb-6">Bienvenue sur l’Avenue ! Ta boutique est créée 🎉 Commence par ta vitrine, puis ajoute ta première création.</div>
      )}

      <Parcours
        boutique={boutique}
        profil={profil}
        nbArticles={articles.length}
        nbVideos={videos.length}
        paiementsActifs={paiements === "actif"}
        onAller={allerA}
      />

      {/* Gros boutons : on voit tout de suite où aller */}
      <div ref={refOnglets} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8 scroll-mt-28">
        {ONGLETS.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => setOnglet(o.id)}
            className={`rounded-2xl border-2 p-4 text-left transition ${
              onglet === o.id ? "border-cyan-400 bg-cyan-400/10" : "border-white/10 bg-[#15141a]/90 hover:border-white/30"
            }`}
          >
            <span className="text-2xl" aria-hidden="true">{o.icone}</span>
            <span className={`block font-bold mt-1 ${onglet === o.id ? "text-cyan-400" : "text-white"}`}>{o.label}</span>
            <span className="block text-xs text-stone-400">{o.aide}</span>
          </button>
        ))}
      </div>



      {userId && onglet === "articles" && (
        <MesArticles userId={userId} articles={articles} onChange={() => chargerProduits(userId)} />
      )}
      {userId && onglet === "videos" && (
        <MesVideos userId={userId} videos={videos} onChange={() => chargerProduits(userId)} />
      )}
      {userId && onglet === "ventes" && <MesVentes userId={userId} />}
      {userId && onglet === "paiements" && <MesPaiements etat={paiements} onChange={setPaiements} />}
      {userId && onglet === "boutique" && (
        <FicheBoutique
          key={boutique.id}
          userId={userId}
          boutique={boutique}
          onSaved={async () => setBoutique(await chargerBoutique(userId))}
        />
      )}
    </main>
  );
}

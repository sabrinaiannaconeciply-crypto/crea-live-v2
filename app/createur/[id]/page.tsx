"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import { chargerBoutique, Boutique, useCompte } from "../../../lib/compte";
import CarteArticle from "../../components/CarteArticle";
import CarteVideo from "../../components/CarteVideo";
import BoutonPartager from "../../components/BoutonPartager";
import BoutonSignaler from "../../components/BoutonSignaler";

const LIMITE = 15;

/** Page profil publique d'un créateur. */
export default function PageCreateur() {
  const params = useParams();
  const id = String((params as any)?.id || "");
  const [boutique, setBoutique] = useState<Boutique | null>(null);
  const [articles, setArticles] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifie, setVerifie] = useState(false);
  const { user } = useCompte();

  useEffect(() => {
    if (!id) return;
    const charger = async () => {
      const [b, a, v, pv] = await Promise.all([
        chargerBoutique(id),
        supabase.from("articles").select("*").eq("seller_id", id).eq("status", "published").order("created_at", { ascending: false }),
        supabase.from("live_stock").select("*").eq("seller_id", id).eq("status", "actif").order("created_at", { ascending: false }),
        supabase.from("paiements_vendeurs").select("paiements_actifs").eq("seller_id", id).maybeSingle(),
      ]);
      setVerifie(!!(pv.data as any)?.paiements_actifs);
      setBoutique(b);
      setArticles(a.data || []);
      setVideos(v.data || []);
      setLoading(false);
    };
    charger();
  }, [id]);

  if (loading) {
    return <p className="text-stone-400 text-center py-24">Chargement…</p>;
  }

  if (!boutique) {
    return (
      <main className="conteneur py-24 text-center">
        <h1 className="titre-page mb-6">Créateur introuvable</h1>
        <Link href="/createurs" className="btn-contour mt-6">Voir tous les créateurs</Link>
      </main>
    );
  }

  const estProprio = !!user && user.id === id;
  const instagram = boutique.instagram?.replace(/^@/, "").trim();
  const site = boutique.website ? (boutique.website.startsWith("http") ? boutique.website : `https://${boutique.website}`) : "";
  const depuis = boutique.created_at
    ? new Date(boutique.created_at).toLocaleDateString("fr-BE", { month: "long", year: "numeric" })
    : "";
  const annee = boutique.created_at ? new Date(boutique.created_at).getFullYear() : null;
  const infos = [boutique.categorie, boutique.city].filter(Boolean).join(" · ");

  return (
    <main>
      {/* Couverture */}
      <section className="relative">
        <div className="relative h-36 md:h-60 overflow-hidden bg-gradient-to-r from-indigo-950 via-purple-950 to-sky-950">
          {boutique.cover_url ? (
            <img src={boutique.cover_url} alt="" className="w-full h-full object-cover rounded-none" />
          ) : (
            <div aria-hidden="true">
              <img src="/da/splash-violet2.svg" alt="" className="absolute -left-14 -top-28 w-72 opacity-60 rounded-none" />
              <img src="/da/splash-cyan2.svg" alt="" className="absolute -right-10 -top-16 w-60 opacity-50 rounded-none" />
              <img src="/da/splash-vert.svg" alt="" className="absolute left-1/2 -bottom-24 w-44 opacity-40 rounded-none" />
            </div>
          )}
          <div className="absolute right-3 top-3 md:right-6 md:top-5 flex gap-2">
            {estProprio && (
              <Link href="/vendeur?onglet=boutique" className="btn-discret bg-black/70">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" strokeLinejoin="round" /><circle cx="12" cy="13" r="3.5" /></svg>
                Changer la couverture
              </Link>
            )}
            <BoutonPartager titre={boutique.name} />
          </div>
        </div>

        {/* Logo + nom */}
        <div className="conteneur relative flex flex-col md:flex-row items-center md:items-end gap-4 md:gap-8 -mt-16 md:-mt-20 text-center md:text-left">
          <div className="relative flex-shrink-0">
            <img src="/da/splash-rose3.svg" alt="" aria-hidden="true" className="absolute -left-10 -top-8 w-48 md:w-64 rounded-none pointer-events-none" />
            {boutique.logo_url ? (
              <img
                src={boutique.logo_url}
                alt={boutique.name}
                className="relative w-28 h-28 md:w-40 md:h-40 rounded-full object-cover border-4 border-[#0b0b0b] ring-[3px] ring-pink-500"
              />
            ) : (
              <div className="relative w-28 h-28 md:w-40 md:h-40 rounded-full bg-[#2a2433] border-4 border-[#0b0b0b] ring-[3px] ring-pink-500 flex items-center justify-center font-serif text-5xl text-cyan-400">
                {boutique.name.charAt(0).toUpperCase()}
              </div>
            )}
            {estProprio && (
              <Link
                href="/vendeur?onglet=boutique"
                aria-label="Changer mon logo ou ma photo"
                className="absolute bottom-1 right-1 w-10 h-10 rounded-full bg-cyan-400 text-black flex items-center justify-center border-2 border-[#0b0b0b] hover:bg-cyan-300"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" strokeLinejoin="round" /><circle cx="12" cy="13" r="3.5" /></svg>
              </Link>
            )}
          </div>
          <div className="flex-1 md:pb-2">
            {infos && <p className="surtitre">{infos}</p>}
            <h1 className="tag text-4xl md:text-6xl leading-[0.95] -rotate-2 mt-1">{boutique.name}</h1>
            {verifie && (
              <p className="inline-flex items-center gap-1.5 mt-3 mr-2 text-xs font-bold uppercase tracking-[0.12em] text-emerald-300 border border-emerald-400/60 rounded-full px-3 py-1">
                ✓ Identité vérifiée
              </p>
            )}
            {(boutique as any).statut_vendeur && (
              <p className="inline-flex items-center gap-1.5 mt-3 text-xs font-bold uppercase tracking-[0.12em] text-stone-300 border border-white/25 rounded-full px-3 py-1">
                {(boutique as any).statut_vendeur === "professionnel"
                  ? `Vendeur professionnel${(boutique as any).numero_entreprise ? " · " + (boutique as any).numero_entreprise : ""}`
                  : "Vendeur particulier"}
              </p>
            )}
            {(boutique as any).adresse_boutique && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((boutique as any).adresse_boutique)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-cyan-400 hover:text-cyan-300 mt-3"
              >
                📍 Boutique sur place : {(boutique as any).adresse_boutique}
              </a>
            )}
            <p className="text-sm text-stone-300 mt-3">
              {instagram ? `@${instagram}` : ""}
              {instagram && depuis ? " · " : ""}
              {depuis ? `membre depuis ${depuis}` : ""}
            </p>
            {!estProprio && (
              <div className="mt-2">
                <BoutonSignaler cibleType="createur" cibleId={id} libelle="Signaler ce créateur" />
              </div>
            )}
          </div>
          {(instagram || site) && (
            <div className="flex gap-2 md:pb-3">
              {instagram && (
                <a href={`https://instagram.com/${instagram}`} target="_blank" rel="noopener noreferrer" className="btn-discret border-2 border-pink-500 font-bold">
                  Instagram
                </a>
              )}
              {site && (
                <a href={site} target="_blank" rel="noopener noreferrer" className="btn-discret border-2 border-white font-bold">
                  Site web
                </a>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Histoire + compteurs */}
      <section className="conteneur mt-8 grid gap-4 md:grid-cols-[2fr_1fr]">
        <div className="carte p-5 md:p-6">
          <p className="font-serif uppercase text-lg text-cyan-400">Mon histoire</p>
          <p className="text-sm text-stone-200 leading-relaxed mt-2 whitespace-pre-line">
            {boutique.bio || "Ce créateur n’a pas encore écrit sa présentation."}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { n: articles.length, l: articles.length > 1 ? "créations" : "création", c: "border-t-cyan-400" },
            { n: videos.length, l: videos.length > 1 ? "vidéos" : "vidéo", c: "border-t-pink-500" },
            { n: annee ?? "—", l: "sur l’Avenue", c: "border-t-violet-500" },
          ].map((s) => (
            <div key={s.l} className={`carte border-t-[3px] ${s.c} p-3 text-center flex flex-col justify-center`}>
              <p className="font-serif text-2xl md:text-3xl">{s.n}</p>
              <p className="text-xs text-stone-400">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Vidéos */}
      {videos.length > 0 && (
        <section className="conteneur mt-10">
          <h2 className="titre-section mb-5">En <span className="text-pink-400">vidéo</span></h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {videos.map((p) => <CarteVideo key={p.id} produit={p} />)}
          </div>
        </section>
      )}

      {/* Boutique */}
      <section className="conteneur mt-10">
        <div className="flex items-end justify-between gap-4 mb-5">
          <h2 className="titre-section">Ma <span className="text-cyan-400">boutique</span></h2>
          <p className="text-sm text-stone-400">{articles.length} création{articles.length > 1 ? "s" : ""} sur {LIMITE}</p>
        </div>
        {articles.length === 0 ? (
          <div className="carte p-12 text-center text-stone-400">Aucun article en boutique pour le moment.</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
            {articles.map((p) => <CarteArticle key={p.id} article={p} />)}
          </div>
        )}
      </section>
    </main>
  );
}

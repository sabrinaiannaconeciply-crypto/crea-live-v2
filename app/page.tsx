"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import { chargerNomsBoutiques } from "../lib/compte";
import { ajouterAuPanier } from "../lib/panier";
import { formatPrix } from "../lib/format";
import CarteVideo from "./components/CarteVideo";

// 👉 Photo de la bannière (à droite). Remplacez par votre propre photo en HD :
// déposez-la dans public/da/ ou collez un lien Supabase Storage.
const PHOTO_BANNIERE = "/da/hero.jpg";

const ATOUTS = [
  { t: "Livraison rapide", d: "Belgique, France, Lux., Pays-Bas", i: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" },
  { t: "Paiement sécurisé", d: "Carte & Bancontact", i: "M3 6h18v12H3zM3 10h18M7 15h4" },
  { t: "Créateurs indépendants", d: "Soutenez les talents", i: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20c0-3 3-5 6-5s6 2 6 5M14 15.5c.6-.3 1.3-.5 2-.5 3 0 6 2 6 5" },
  { t: "Vidéos shopping", d: "Regardez, achetez", i: "M7 4l13 8-13 8V4Z" },
  { t: "Mode responsable", d: "Des créations durables", i: "M5 19C5 10 11 4 20 4c0 9-6 15-15 15ZM5 19l8-8" },
];

function Icone({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** Petite carte produit « Nos créations » avec bouton panier noir. */
function CarteMini({ p }: { p: any }) {
  const [ok, setOk] = useState(false);
  const aDesOptions = Array.isArray(p.variantes) && p.variantes.filter(Boolean).length > 0;
  const epuise = typeof p.stock === "number" && p.stock <= 0;

  const ajouter = () => {
    const fait = ajouterAuPanier({
      id: String(p.id),
      source: "boutique",
      title: p.title,
      price_cents: p.price_cents,
      image_url: p.image_url || "",
      variante: "",
      seller_id: p.seller_id || null,
      stock_max: typeof p.stock === "number" ? p.stock : null,
    });
    if (fait) {
      setOk(true);
      setTimeout(() => setOk(false), 1500);
    }
  };

  const classeBouton =
    "w-9 h-9 flex-shrink-0 rounded-md bg-black text-white flex items-center justify-center hover:bg-yellow-400 hover:text-black transition disabled:opacity-30";
  const iconePanier = ok ? (
    <span className="text-sm font-bold">✓</span>
  ) : (
    <Icone d="M2 3h3l2.5 12h11.5l2-8H6.2M9 20h.01M18 20h.01" className="w-4 h-4" />
  );

  return (
    <div className="flex flex-col">
      <Link href={`/boutique#article-${p.id}`} className="block bg-stone-200/70 rounded-lg overflow-hidden aspect-square">
        {p.image_url ? (
          <img src={p.image_url} alt={p.title} className="w-full h-full object-cover rounded-none hover:scale-105 transition duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-stone-500">Sans photo</div>
        )}
      </Link>
      <div className="flex items-end justify-between gap-2 mt-2.5">
        <div className="min-w-0">
          <p className="text-sm font-semibold truncate">{p.title}</p>
          <p className="text-sm font-bold">{formatPrix(p.price_cents)}</p>
        </div>
        {aDesOptions ? (
          <Link href={`/boutique#article-${p.id}`} aria-label={`Choisir une option pour ${p.title}`} className={classeBouton}>
            {iconePanier}
          </Link>
        ) : (
          <button type="button" onClick={ajouter} disabled={epuise} aria-label={`Ajouter ${p.title} au panier`} className={classeBouton}>
            {iconePanier}
          </button>
        )}
      </div>
    </div>
  );
}

export default function HomePage() {
  const [videos, setVideos] = useState<any[]>([]);
  const [articles, setArticles] = useState<any[]>([]);
  const [noms, setNoms] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const charger = async () => {
      const [v, a] = await Promise.all([
        supabase.from("live_stock").select("*").eq("status", "actif").order("created_at", { ascending: false }).limit(5),
        supabase.from("articles").select("*").eq("status", "published").order("created_at", { ascending: false }).limit(4),
      ]);
      const listeV = v.data || [];
      setVideos(listeV);
      setArticles(a.data || []);
      setNoms(await chargerNomsBoutiques(listeV.map((p: any) => p.seller_id)));
      setLoading(false);
    };
    charger();
  }, []);

  const vedette = videos.find((p) => p.video_url);
  const autresVideos = videos.filter((p) => p !== vedette).slice(0, 4);

  return (
    <main>
      {/* ═══════════ BANNIÈRE ═══════════ */}
      <section className="relative overflow-hidden bg-[#141414] text-white">
        {/* Mur & éclaboussures */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,#2a2a2a_0%,#111_70%)]" />
        <img src="/da/splash-jaune.svg" alt="" aria-hidden="true" className="absolute -left-16 top-6 w-[420px] opacity-95 rounded-none pointer-events-none" />
        <img src="/da/splash-orange.svg" alt="" aria-hidden="true" className="absolute left-[30%] -top-24 w-[300px] opacity-90 rounded-none pointer-events-none" />
        <img src="/da/splash-cyan.svg" alt="" aria-hidden="true" className="absolute left-[42%] top-4 w-[200px] opacity-90 rounded-none pointer-events-none" />
        <img src="/da/splash-rose.svg" alt="" aria-hidden="true" className="absolute left-[8%] bottom-[-80px] w-[180px] opacity-80 rounded-none pointer-events-none" />

        <div className="relative conteneur grid md:grid-cols-[1.25fr_1fr] items-stretch min-h-[520px]">
          <div className="py-16 md:py-20 flex flex-col justify-center z-10">
            <h1 className="font-serif uppercase leading-[0.85] -rotate-3 [text-shadow:4px_4px_0_#000]">
              <span className="block text-6xl sm:text-7xl md:text-8xl">Avenue</span>
              <span className="block text-5xl sm:text-6xl md:text-7xl">
                <span className="text-yellow-400">des</span> Créateurs
              </span>
            </h1>
            <div className="mt-6">
              <span className="bandeau text-lg sm:text-2xl">Créer • Vendre • Partager • En vidéo</span>
            </div>
            <p className="mt-6 text-base sm:text-lg font-semibold uppercase tracking-wide text-white/90">
              La plateforme qui met les créateurs en lumière
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              <Link href="/boutique" className="btn-or">
                Découvrir la boutique <span aria-hidden="true">→</span>
              </Link>
              <Link href="/live" className="btn-contour-blanc">
                Voir les vidéos
                <span className="w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-[10px]" aria-hidden="true">▶</span>
              </Link>
            </div>
            <p className="hidden lg:block font-serif uppercase text-2xl leading-tight -rotate-12 mt-12 text-white/90 w-40">
              More creators, less limits
            </p>
          </div>

          {/* Photo + stickers */}
          <div className="relative hidden md:block">
            <img
              src={PHOTO_BANNIERE}
              alt=""
              className="absolute inset-0 w-full h-full object-cover object-top rounded-none"
            />
            <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#141414] to-transparent" />
            <div className="absolute top-6 -right-2 bg-yellow-400 text-black font-serif uppercase text-lg leading-tight px-5 py-4 rotate-6 shadow-xl max-w-[190px] [clip-path:polygon(4%_0,100%_6%,96%_100%,0_94%)]">
              Les talents d’aujourd’hui, le monde de demain ♥
            </div>
            <div className="absolute bottom-10 right-4 bg-yellow-400 text-black font-serif uppercase text-xl leading-tight px-6 py-5 -rotate-6 shadow-xl max-w-[200px] [clip-path:polygon(0_6%,96%_0,100%_92%,5%_100%)]">
              ♛ Ici les idées deviennent réalité
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ ATOUTS ═══════════ */}
      <section className="bg-white border-b border-stone-200">
        <div className="conteneur grid grid-cols-2 md:grid-cols-5 divide-x divide-stone-200">
          {ATOUTS.map((a) => (
            <div key={a.t} className="flex items-center gap-3 px-3 md:px-5 py-5">
              <Icone d={a.i} className="w-8 h-8 flex-shrink-0 text-black" />
              <div>
                <p className="text-sm font-bold leading-tight">{a.t}</p>
                <p className="text-xs text-stone-500">{a.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════ VIDÉOS + NOS CRÉATIONS ═══════════ */}
      <section className="conteneur py-14 grid gap-10 lg:grid-cols-[0.9fr_1fr_2fr] items-start">
        {/* Intro vidéos */}
        <div>
          <div className="flex items-start gap-3">
            <h2 className="titre-section -rotate-2 text-4xl md:text-5xl">Les vidéos des créateurs</h2>
            <span className="w-14 h-14 rounded-full bg-[#E8175D] text-white flex items-center justify-center flex-shrink-0 shadow-lg" aria-hidden="true">
              <Icone d="M9 7l8 5-8 5V7Z" className="w-6 h-6 fill-white" />
            </span>
          </div>
          <p className="text-stone-700 mt-5">
            Découvrez les créateurs, regardez leurs créations en vidéo et achetez en un clic !
          </p>
          <Link href="/live" className="btn-noir mt-6">
            Voir toutes les vidéos <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Vidéo à la une */}
        <Link href="/live" className="relative block rounded-xl overflow-hidden bg-[#2a1640] aspect-[4/5] lg:aspect-auto lg:h-full min-h-[320px] group">
          {vedette ? (
            <video
              src={vedette.video_url}
              poster={vedette.image_url || undefined}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#5b2a86] via-[#2a1640] to-[#E8175D]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
          <span className="absolute top-4 left-4 bg-[#E8175D] text-white text-sm font-bold uppercase px-3 py-1.5 rounded-md">▶ Vidéo</span>
          <p className="absolute bottom-5 right-5 left-5 text-right font-serif uppercase text-2xl text-white -rotate-6 leading-tight">
            {vedette ? vedette.title : "Bientôt ici : vos vidéos"} ♥
          </p>
        </Link>

        {/* Nos créations */}
        <div>
          <div className="flex items-end justify-between gap-4 mb-6">
            <h2 className="titre-section -rotate-1">Nos créations</h2>
            <Link href="/boutique" className="text-sm font-semibold hover:text-orange-600 whitespace-nowrap">
              Voir tout →
            </Link>
          </div>
          {loading ? (
            <p className="text-stone-500 py-10">Chargement…</p>
          ) : articles.length === 0 ? (
            <div className="carte p-10 text-center text-stone-600">Les premières créations arrivent bientôt.</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {articles.map((p) => <CarteMini key={p.id} p={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════ DERNIÈRES VIDÉOS ═══════════ */}
      {autresVideos.length > 0 && (
        <section className="conteneur pb-6">
          <h2 className="titre-section -rotate-1 mb-8">Dernières présentations</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {autresVideos.map((p) => (
              <CarteVideo key={p.id} produit={p} nomBoutique={noms[p.seller_id]} />
            ))}
          </div>
        </section>
      )}

      {/* ═══════════ APPEL AUX CRÉATEURS ═══════════ */}
      <section className="conteneur mt-14">
        <div className="relative overflow-hidden rounded-2xl bg-yellow-400 px-8 py-14 md:px-14 text-center">
          <img src="/da/splash-orange.svg" alt="" aria-hidden="true" className="absolute -left-16 -bottom-20 w-64 opacity-80 rounded-none pointer-events-none" />
          <img src="/da/splash-cyan.svg" alt="" aria-hidden="true" className="absolute -right-10 -top-16 w-52 opacity-80 rounded-none pointer-events-none" />
          <div className="relative">
            <p className="font-serif uppercase text-xl -rotate-2">Vous êtes créateur ?</p>
            <h2 className="font-serif uppercase text-4xl md:text-5xl mt-2 leading-none">Ouvrez votre boutique</h2>
            <p className="max-w-xl mx-auto mt-5 font-medium">
              Créez votre profil, ajoutez jusqu’à 15 articles en boutique et autant de vidéos que vous voulez.
              Vous ne payez qu’une petite commission quand vous vendez.
            </p>
            <Link href="/inscription?role=vendeur" className="btn-noir mt-8">
              Devenir créateur <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

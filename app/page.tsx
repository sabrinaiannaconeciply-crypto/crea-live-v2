"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import { chargerNomsBoutiques } from "../lib/compte";
import { ajouterAuPanier } from "../lib/panier";
import { formatPrix } from "../lib/format";
import CarteVideo from "./components/CarteVideo";

// 👉 Photo de la bannière (à droite, ordinateur uniquement).
// Remplacez par votre photo en HD : déposez-la dans public/da/ ou collez un lien Supabase Storage.
// Mettez "" pour ne pas afficher de photo.
const PHOTO_BANNIERE = "/da/hero.jpg";

// Couleur du bouton + de chaque carte, à tour de rôle
const COULEURS = ["bg-cyan-400", "bg-pink-500", "bg-violet-500", "bg-green-500", "bg-blue-500"];
const COULEURS_TEXTE = ["text-cyan-400", "text-pink-400", "text-violet-400", "text-green-400", "text-blue-400"];

/** Petite carte produit « Nos créations ». */
function CarteMini({ p, i, nomBoutique }: { p: any; i: number; nomBoutique?: string }) {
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
      supplement_port: p.supplement_port_cents || 0,
    });
    if (fait) {
      setOk(true);
      setTimeout(() => setOk(false), 1500);
    }
  };

  const classeBouton = `w-9 h-9 flex-shrink-0 rounded-full ${COULEURS[i % 5]} text-black flex items-center justify-center hover:brightness-110 transition disabled:opacity-30`;
  const icone = ok ? (
    <span className="text-sm font-bold">✓</span>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className="w-4 h-4" aria-hidden="true">
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  );

  return (
    <div className="carte overflow-hidden flex flex-col">
      <Link href={`/boutique#article-${p.id}`} className="block bg-white/5 aspect-square overflow-hidden">
        {p.image_url ? (
          <img src={p.image_url} alt={p.title} className="w-full h-full object-cover rounded-none hover:scale-105 transition duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-stone-500">Sans photo</div>
        )}
      </Link>
      <div className="flex items-end justify-between gap-2 p-3">
        <div className="min-w-0">
          {nomBoutique && (
            <p className={`text-[10px] font-bold uppercase tracking-[0.15em] truncate ${COULEURS_TEXTE[i % 5]}`}>{nomBoutique}</p>
          )}
          <p className="text-sm font-semibold truncate">{p.title}</p>
          <p className="text-sm font-bold">{formatPrix(p.price_cents)}</p>
        </div>
        {aDesOptions ? (
          <Link href={`/boutique#article-${p.id}`} aria-label={`Choisir une option pour ${p.title}`} className={classeBouton}>
            {icone}
          </Link>
        ) : (
          <button type="button" onClick={ajouter} disabled={epuise} aria-label={`Ajouter ${p.title} au panier`} className={classeBouton}>
            {icone}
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
        supabase.from("live_stock").select("*").eq("status", "actif").order("created_at", { ascending: false }).limit(4),
        supabase.from("articles").select("*").eq("status", "published").order("created_at", { ascending: false }).limit(5),
      ]);
      const listeV = v.data || [];
      const listeA = a.data || [];
      setVideos(listeV);
      setArticles(listeA);
      setNoms(await chargerNomsBoutiques([...listeV, ...listeA].map((p: any) => p.seller_id)));
      setLoading(false);
    };
    charger();
  }, []);

  return (
    <main>
      {/* ═══════════ BANNIÈRE (pleine largeur, compacte) ═══════════ */}
      <section className="relative overflow-hidden min-h-[340px]">
        {PHOTO_BANNIERE && (
          <div className="hidden lg:block absolute right-0 top-0 h-full w-[300px]">
            <img src={PHOTO_BANNIERE} alt="" className="w-full h-full object-cover object-top rounded-none" />
            <div className="absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-[#141319] to-transparent" />
          </div>
        )}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          <img src="/da/splash-cyan2.svg" alt="" className="absolute left-0 md:left-10 -top-10 w-56 md:w-72 rounded-none" />
          <img src="/da/splash-violet2.svg" alt="" className="absolute left-40 md:left-72 -top-28 w-64 md:w-80 rounded-none" />
          <img src="/da/splash-rose3.svg" alt="" className="absolute right-0 md:right-auto md:left-[540px] top-4 w-44 md:w-64 rounded-none" />
          <img src="/da/splash-jaune.svg" alt="" className="absolute left-20 md:left-36 top-36 w-32 md:w-48 rounded-none" />
          <img src="/da/splash-bleu2.svg" alt="" className="hidden md:block absolute left-[680px] -top-28 w-48 rounded-none" />
          <img src="/da/splash-vert.svg" alt="" className="absolute -left-14 top-44 w-40 md:w-48 rounded-none" />
        </div>

        <div className="relative conteneur py-8 md:py-9">
          <h1 className="leading-[0.86] -rotate-[5deg] origin-left text-center md:text-left">
            <span className="tag block text-6xl md:text-[92px]">Avenue</span>
            <span className="tag tag-rose text-4xl md:text-[54px]">des</span>{" "}
            <span className="tag text-5xl md:text-[84px]">Créateurs</span>
          </h1>
          <div className="text-center md:text-left mt-5">
            <span className="bandeau text-sm md:text-lg">Créer • Vendre • Partager • En vidéo</span>
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-6 max-w-xs sm:max-w-none mx-auto md:mx-0">
            <Link href="/boutique" className="btn-or px-5 py-2.5 text-sm">Découvrir la boutique →</Link>
            <Link href="/live" className="btn-contour px-5 py-2.5 text-sm">Voir les vidéos ▶</Link>
            <Link href="/inscription?role=vendeur" className="btn-violet px-5 py-2.5 text-sm">Je suis créateur ★</Link>
          </div>
        </div>
        <p aria-hidden="true" className="hidden xl:block absolute right-[340px] bottom-8 font-serif uppercase text-xl leading-none -rotate-[10deg] [text-shadow:2px_2px_0_#000]">
          More creators<br />less limits
        </p>
      </section>

      {/* ═══════════ NOS CRÉATIONS ═══════════ */}
      <section className="conteneur pt-10 pb-6">
        <div className="flex items-end justify-between gap-4 mb-5">
          <h2 className="titre-section">Nos <span className="text-cyan-400">créations</span></h2>
          <Link href="/boutique" className="text-sm font-semibold hover:text-cyan-400 whitespace-nowrap">Voir toute la boutique →</Link>
        </div>
        {loading ? (
          <p className="text-stone-500 py-10">Chargement…</p>
        ) : articles.length === 0 ? (
          <div className="carte p-10 text-center text-stone-400">Les premières créations arrivent bientôt.</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
            {articles.map((p, i) => <CarteMini key={p.id} p={p} i={i} nomBoutique={noms[p.seller_id]} />)}
          </div>
        )}
      </section>

      {/* ═══════════ VIDÉOS ═══════════ */}
      <section className="conteneur py-6">
        <div className="flex items-end justify-between gap-4 mb-5">
          <h2 className="titre-section">Les vidéos <span className="text-pink-400">des créateurs</span></h2>
          <Link href="/live" className="text-sm font-semibold hover:text-cyan-400 whitespace-nowrap">Toutes les vidéos →</Link>
        </div>
        {loading ? null : videos.length === 0 ? (
          <div className="carte p-10 text-center text-stone-400">Les premières vidéos arrivent bientôt.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {videos.map((p) => <CarteVideo key={p.id} produit={p} nomBoutique={noms[p.seller_id]} />)}
          </div>
        )}
      </section>

      {/* ═══════════ APPEL AUX CRÉATEURS ═══════════ */}
      <section className="conteneur pt-6">
        <div className="relative overflow-hidden carte px-6 py-8 md:px-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <img src="/da/splash-violet2.svg" alt="" aria-hidden="true" className="absolute -left-16 -top-24 w-60 rounded-none pointer-events-none" />
          <img src="/da/splash-cyan2.svg" alt="" aria-hidden="true" className="absolute right-1/3 -bottom-28 w-52 opacity-60 rounded-none pointer-events-none" />
          <div className="relative md:pl-20">
            <p className="tag text-3xl md:text-4xl leading-tight [-webkit-text-stroke-width:3px]">Vous créez ? Ouvrez votre boutique</p>
            <p className="text-stone-300 mt-3 text-sm">15 articles gratuits en boutique, vidéos illimitées, pas d’abonnement : une petite commission par vente.</p>
          </div>
          <div className="relative flex flex-wrap gap-3 flex-shrink-0">
            <Link href="/inscription?role=vendeur" className="btn-violet px-5 py-2.5 text-sm">Devenir créateur</Link>
            <Link href="/connexion" className="btn-contour px-5 py-2.5 text-sm">J’ai déjà un compte</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

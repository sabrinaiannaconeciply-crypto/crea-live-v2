"use client";

import { useState } from "react";
import { supabase, envoyerFichier, TAILLE_MAX_FICHIER } from "../../../lib/supabase";
import { formatPrix, prixEnCentimes } from "../../../lib/format";
import { CATEGORIES } from "./FicheBoutique";

type Props = { userId: string; videos: any[]; onChange: () => void };

const PRESETS: Record<string, string[]> = {
  "Tailles S → XL": ["S", "M", "L", "XL"],
  "Tailles 36 → 44": ["36", "38", "40", "42", "44"],
};

/** Vidéos shoppables : pas de limite (table live_stock). */
export default function MesVideos({ userId, videos, onChange }: Props) {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("1");
  const [categorie, setCategorie] = useState(CATEGORIES[0]);
  const [variantes, setVariantes] = useState<string[]>([]);
  const [nouvelle, setNouvelle] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [video, setVideo] = useState<File | null>(null);
  const [etape, setEtape] = useState(""); // texte affiché pendant l'envoi
  const [message, setMessage] = useState<{ texte: string; ok: boolean } | null>(null);
  const [cleFichiers, setCleFichiers] = useState(0);

  const envoi = etape !== "";

  const ajouterVariante = () => {
    const v = nouvelle.trim();
    if (v && !variantes.includes(v)) setVariantes([...variantes, v]);
    setNouvelle("");
  };

  const publier = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const cents = prixEnCentimes(price);
    if (!title.trim() || cents === null || cents < 50) {
      setMessage({ texte: "Indiquez un nom et un prix (0,50 € minimum).", ok: false });
      return;
    }
    if (!video) {
      setMessage({ texte: "Choisissez une vidéo (MP4).", ok: false });
      return;
    }
    if (video.size > TAILLE_MAX_FICHIER) {
      setMessage({ texte: "Vidéo trop lourde : 50 Mo maximum. Compressez-la (ex. avec CapCut) puis réessayez.", ok: false });
      return;
    }

    try {
      setEtape("Envoi de la vidéo…");
      const videoUrl = await envoyerFichier(userId, "videos", video);
      setEtape("Envoi de la photo…");
      const imageUrl = image ? await envoyerFichier(userId, "videos", image) : "";
      setEtape("Publication…");
      const { error } = await supabase.from("live_stock").insert({
        seller_id: userId,
        title: title.trim(),
        price_cents: cents,
        stock: Math.max(0, parseInt(stock) || 0),
        categorie,
        variantes,
        image_url: imageUrl,
        video_url: videoUrl,
        status: "actif",
      });
      if (error) throw new Error(error.message);

      setTitle("");
      setPrice("");
      setStock("1");
      setVariantes([]);
      setImage(null);
      setVideo(null);
      setCleFichiers((k) => k + 1);
      setMessage({ texte: "Vidéo publiée ! Elle est visible sur la page Vidéos.", ok: true });
      onChange(); // rafraîchit la liste sans recharger la page
    } catch (err: any) {
      setMessage({ texte: "Erreur : " + (err?.message || "envoi impossible"), ok: false });
    } finally {
      setEtape(""); // corrige le bouton « Upload en cours… » qui restait bloqué
    }
  };

  const basculer = async (v: any) => {
    await supabase
      .from("live_stock")
      .update({ status: v.status === "actif" ? "inactif" : "actif" })
      .eq("id", v.id);
    onChange();
  };

  const supprimer = async (v: any) => {
    if (!window.confirm(`Supprimer la vidéo « ${v.title} » ?`)) return;
    await supabase.from("live_stock").delete().eq("id", v.id);
    onChange();
  };

  const classeFichier =
    "block w-full text-sm text-stone-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-stone-800 file:text-stone-200 hover:file:bg-stone-700";

  return (
    <div className="grid lg:grid-cols-[380px_1fr] gap-8 items-start">
      <form onSubmit={publier} className="carte p-6 space-y-4 lg:sticky lg:top-24">
        <div>
          <h2 className="font-serif text-2xl text-amber-500">Nouvelle vidéo</h2>
          <p className="text-sm text-stone-500 mt-1">Présentez un produit en vidéo. Aucune limite.</p>
        </div>
        {message && <div className={message.ok ? "alerte-ok" : "alerte-erreur"}>{message.texte}</div>}

        <div>
          <label htmlFor="v-video" className="label">Vidéo MP4 * (50 Mo max)</label>
          <input key={`v${cleFichiers}`} id="v-video" type="file" accept="video/mp4,video/quicktime,video/*" onChange={(e) => setVideo(e.target.files?.[0] || null)} className={classeFichier} />
        </div>
        <div>
          <label htmlFor="v-title" className="label">Nom du produit *</label>
          <input id="v-title" type="text" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} className="champ" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="v-price" className="label">Prix (€) *</label>
            <input id="v-price" type="text" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className="champ" placeholder="24,90" />
          </div>
          <div>
            <label htmlFor="v-stock" className="label">Stock</label>
            <input id="v-stock" type="number" min={0} value={stock} onChange={(e) => setStock(e.target.value)} className="champ" />
          </div>
        </div>
        <div>
          <label htmlFor="v-cat" className="label">Catégorie</label>
          <select id="v-cat" value={categorie} onChange={(e) => setCategorie(e.target.value)} className="champ">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <p className="label">Options (tailles, couleurs, parfums…)</p>
          {variantes.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {variantes.map((v) => (
                <button key={v} type="button" onClick={() => setVariantes(variantes.filter((x) => x !== v))} className="puce puce-active text-xs px-3 py-1" title="Retirer">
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
                  ajouterVariante();
                }
              }}
              placeholder="Ex. : M, Rouge, Vanille…"
              className="champ"
            />
            <button type="button" onClick={ajouterVariante} className="btn-discret whitespace-nowrap">+ Ajouter</button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {Object.keys(PRESETS).map((k) => (
              <button key={k} type="button" onClick={() => setVariantes(PRESETS[k])} className="text-xs text-stone-500 hover:text-amber-500 underline underline-offset-2">
                {k}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="v-img" className="label">Photo du produit (miniature)</label>
          <input key={`i${cleFichiers}`} id="v-img" type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} className={classeFichier} />
        </div>

        <button type="submit" disabled={envoi} className="btn-or w-full">
          {envoi ? etape : "Publier la vidéo"}
        </button>
      </form>

      <div>
        <h2 className="font-serif text-2xl text-white mb-5">
          Mes vidéos <span className="text-stone-500 text-lg">({videos.length})</span>
        </h2>
        {videos.length === 0 ? (
          <div className="carte p-12 text-center text-stone-400">Aucune vidéo pour l’instant.</div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-5">
            {videos.map((v) => (
              <div key={v.id} className="carte overflow-hidden">
                {v.video_url && (
                  <video src={v.video_url} controls preload="metadata" playsInline className="w-full aspect-video bg-black object-contain" />
                )}
                <div className="p-4">
                  <p className="text-white truncate">{v.title}</p>
                  <p className="text-sm text-amber-500">
                    {formatPrix(v.price_cents)} <span className="text-stone-500">· stock {v.stock ?? 0}</span>
                  </p>
                  {Array.isArray(v.variantes) && v.variantes.length > 0 && (
                    <p className="text-xs text-stone-500 mt-1">Options : {v.variantes.join(", ")}</p>
                  )}
                  <div className="flex justify-between items-center mt-3">
                    <button type="button" onClick={() => basculer(v)} className="text-sm text-stone-300 hover:text-amber-500">
                      {v.status === "actif" ? "● En ligne — masquer" : "○ Masquée — remettre"}
                    </button>
                    <button type="button" onClick={() => supprimer(v)} className="btn-danger">Supprimer</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { supabase, envoyerFichier, TAILLE_MAX_FICHIER } from "../../../lib/supabase";
import { formatPrix, prixEnCentimes } from "../../../lib/format";
import { CATEGORIES } from "./FicheBoutique";
import ChoixVariantes from "./ChoixVariantes";

type Props = { userId: string; videos: any[]; onChange: () => void };

/** Vidéos shoppables : pas de limite (table live_stock). */
export default function MesVideos({ userId, videos, onChange }: Props) {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("1");
  const [supplement, setSupplement] = useState("");
  const [categorie, setCategorie] = useState(CATEGORIES[0]);
  const [variantes, setVariantes] = useState<string[]>([]);
  const [image, setImage] = useState<File | null>(null);
  const [video, setVideo] = useState<File | null>(null);
  const [etape, setEtape] = useState(""); // texte affiché pendant l'envoi
  const [message, setMessage] = useState<{ texte: string; ok: boolean } | null>(null);
  const [cleFichiers, setCleFichiers] = useState(0);

  const envoi = etape !== "";
  const estVideo = (f: File) => f.type.startsWith("video/") || /\.(mp4|mov|m4v|webm|3gp)$/i.test(f.name);
  // Si une vidéo est choisie dans le champ « photo », on la range au bon endroit
  const choisirImage = (f: File | null) => {
    if (f && estVideo(f)) {
      setVideo(f);
      setMessage({ texte: "C’était une vidéo : je l’ai mise dans le champ « Ta vidéo ». Ajoute une photo seulement si tu veux.", ok: true });
      setCleFichiers((k) => k + 1);
      return;
    }
    setImage(f);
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
      setMessage({ texte: "Choisis d’abord ta vidéo dans la grande case « 1. Ta vidéo » tout en haut.", ok: false });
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
        ...(prixEnCentimes(supplement) ? { supplement_port_cents: prixEnCentimes(supplement) } : {}),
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
      setSupplement("");
      setVariantes([]);
      setImage(null);
      setVideo(null);
      setCleFichiers((k) => k + 1);
      setMessage({
        texte:
          videos.length === 0
            ? "Bravo pour ta première vidéo 🎬 Elle est déjà visible sur la page Vidéos !"
            : "Vidéo publiée ✓ Elle est visible sur la page Vidéos.",
        ok: true,
      });
      setTimeout(() => setMessage((m) => (m && m.ok ? null : m)), 6000);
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
    "block w-full text-sm text-stone-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-white/10 file:text-stone-200 hover:file:bg-white/20";

  return (
    <div className="grid lg:grid-cols-[380px_1fr] gap-8 items-start">
      <form onSubmit={publier} className="carte p-6 space-y-4 lg:sticky lg:top-24">
        <div>
          <h2 className="font-serif text-2xl text-white">Nouvelle vidéo</h2>
          <p className="text-sm text-stone-500 mt-1">Présentez un produit en vidéo. Aucune limite.</p>
        </div>
        {message && <div className={message.ok ? "alerte-ok" : "alerte-erreur"}>{message.texte}</div>}

        <div>
          <p className="label">1. Ta vidéo * <span className="text-stone-500 font-normal">(MP4 ou MOV, 50 Mo max)</span></p>
          <label
            htmlFor="v-video"
            className={`flex flex-col items-center justify-center gap-1 border-2 border-dashed rounded-2xl p-5 cursor-pointer text-center transition ${
              video ? "border-emerald-400 bg-emerald-400/10" : "border-cyan-400/60 hover:bg-cyan-400/10"
            }`}
          >
            <span className="text-3xl" aria-hidden="true">🎬</span>
            {video ? (
              <>
                <span className="font-bold text-emerald-300">✓ Vidéo choisie</span>
                <span className="text-xs text-stone-400 break-all">{video.name} · {(video.size / 1024 / 1024).toFixed(1)} Mo</span>
                <span className="text-xs text-cyan-400 underline">Changer de vidéo</span>
              </>
            ) : (
              <span className="font-bold text-cyan-400">Clique ici pour choisir ta vidéo</span>
            )}
          </label>
          <input
            key={`v${cleFichiers}`}
            id="v-video"
            type="file"
            accept="video/*,.mp4,.mov,.m4v,.webm,.3gp"
            onChange={(e) => setVideo(e.target.files?.[0] || null)}
            className="sr-only"
          />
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

        <ChoixVariantes variantes={variantes} onChange={setVariantes} />
        <div>
          <label htmlFor="v-sup" className="label">Supplément de port (objet lourd, facultatif)</label>
          <input id="v-sup" type="text" inputMode="decimal" value={supplement} onChange={(e) => setSupplement(e.target.value)} className="champ" placeholder="Ex. 4,50" />
          <p className="text-xs text-stone-500 mt-1">Ajouté à tes frais de port pour cet article. Vérifie le prix selon le poids chez le transporteur.</p>
        </div>

        <div>
          <label htmlFor="v-img" className="label">2. Photo miniature <span className="text-stone-500 font-normal">(facultatif, une image : JPG ou PNG)</span></label>
          <input key={`i${cleFichiers}`} id="v-img" type="file" accept="image/*" onChange={(e) => choisirImage(e.target.files?.[0] || null)} className={classeFichier} />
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
                  <p className="text-sm text-cyan-400">
                    {formatPrix(v.price_cents)} <span className="text-stone-500">· stock {v.stock ?? 0}</span>
                  </p>
                  {Array.isArray(v.variantes) && v.variantes.length > 0 && (
                    <p className="text-xs text-stone-500 mt-1">Options : {v.variantes.join(", ")}</p>
                  )}
                  <div className="flex justify-between items-center mt-3">
                    <button type="button" onClick={() => basculer(v)} className="text-sm text-stone-300 hover:text-cyan-400">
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

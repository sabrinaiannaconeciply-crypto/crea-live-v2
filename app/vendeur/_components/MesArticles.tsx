"use client";

import { useState } from "react";
import { supabase, envoyerFichier } from "../../../lib/supabase";
import { formatPrix, prixEnCentimes } from "../../../lib/format";
import { CATEGORIES } from "./FicheBoutique";
import ChoixVariantes from "./ChoixVariantes";

export const LIMITE_ARTICLES = 15;

type Props = { userId: string; articles: any[]; onChange: () => void };

/** Boutique classique : 15 articles maximum par créateur (table articles). */
export default function MesArticles({ userId, articles, onChange }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("1");
  const [supplement, setSupplement] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [categorie, setCategorie] = useState(CATEGORIES[0]);
  const [variantes, setVariantes] = useState<string[]>([]);
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState<{ texte: string; ok: boolean } | null>(null);
  const [cleFichier, setCleFichier] = useState(0); // pour vider le champ fichier

  const restant = LIMITE_ARTICLES - articles.length;

  const ajouter = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const cents = prixEnCentimes(price);
    if (!title.trim() || cents === null) {
      setMessage({ texte: "Indiquez un nom et un prix supérieur à 0 €.", ok: false });
      return;
    }
    if (cents < 50) {
      setMessage({ texte: "Le prix minimum est de 0,50 €.", ok: false });
      return;
    }
    if (restant <= 0) {
      setMessage({ texte: `Vous avez atteint la limite de ${LIMITE_ARTICLES} articles.`, ok: false });
      return;
    }

    setEnvoi(true);
    try {
      const imageUrl = file ? await envoyerFichier(userId, "articles", file) : "";
      const { error } = await supabase.from("articles").insert({
        seller_id: userId,
        title: title.trim(),
        description: description.trim() || null,
        price_cents: cents,
        stock: Math.max(0, parseInt(stock) || 0),
        ...(prixEnCentimes(supplement) ? { supplement_port_cents: prixEnCentimes(supplement) } : {}),
        image_url: imageUrl,
        categorie,
        variantes,
        status: "published",
      });
      if (error) throw new Error(error.message);
      setTitle("");
      setDescription("");
      setPrice("");
      setStock("1");
      setSupplement("");
      setVariantes([]);
      setFile(null);
      setCleFichier((k) => k + 1);
      const nb = articles.length + 1;
      setMessage({
        texte:
          nb === 1
            ? "Bravo, ton premier article est en ligne 🎉 Continue comme ça !"
            : nb === LIMITE_ARTICLES
            ? "Ta boutique est complète : 15 articles, chapeau ✨"
            : "Article publié dans la boutique ✓",
        ok: true,
      });
      setTimeout(() => setMessage((m) => (m && m.ok ? null : m)), 6000);
      onChange();
    } catch (err: any) {
      setMessage({ texte: "Erreur : " + (err?.message || "envoi impossible"), ok: false });
    } finally {
      setEnvoi(false); // le bouton se débloque toujours, même en cas d'erreur
    }
  };

  const basculer = async (a: any) => {
    await supabase
      .from("articles")
      .update({ status: a.status === "published" ? "draft" : "published" })
      .eq("id", a.id);
    onChange();
  };

  const majStock = async (a: any, valeur: string) => {
    const n = Math.max(0, parseInt(valeur) || 0);
    if (n === a.stock) return;
    await supabase.from("articles").update({ stock: n }).eq("id", a.id);
    onChange();
  };

  const supprimer = async (a: any) => {
    if (!window.confirm(`Supprimer « ${a.title} » ?`)) return;
    await supabase.from("articles").delete().eq("id", a.id);
    onChange();
  };

  return (
    <div className="grid lg:grid-cols-[380px_1fr] gap-8 items-start">
      <form onSubmit={ajouter} className="carte p-6 space-y-4 lg:sticky lg:top-24">
        <div>
          <h2 className="font-serif text-2xl text-white">Nouvel article</h2>
          <p className="text-sm text-stone-500 mt-1">
            {restant > 0 ? `Encore ${restant} article${restant > 1 ? "s" : ""} possible${restant > 1 ? "s" : ""} sur ${LIMITE_ARTICLES}.` : "Limite de 15 articles atteinte."}
          </p>
        </div>
        {message && <div className={message.ok ? "alerte-ok" : "alerte-erreur"}>{message.texte}</div>}
        <div>
          <label htmlFor="a-title" className="label">Nom *</label>
          <input id="a-title" type="text" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} className="champ" />
        </div>
        <div>
          <label htmlFor="a-desc" className="label">Description</label>
          <textarea id="a-desc" rows={3} maxLength={600} value={description} onChange={(e) => setDescription(e.target.value)} className="champ" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="a-price" className="label">Prix (€) *</label>
            <input id="a-price" type="text" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className="champ" placeholder="24,90" />
          </div>
          <div>
            <label htmlFor="a-stock" className="label">Stock</label>
            <input id="a-stock" type="number" min={0} value={stock} onChange={(e) => setStock(e.target.value)} className="champ" />
          </div>
        </div>
        <div>
          <label htmlFor="a-cat" className="label">Catégorie</label>
          <select id="a-cat" value={categorie} onChange={(e) => setCategorie(e.target.value)} className="champ">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <ChoixVariantes variantes={variantes} onChange={setVariantes} />
        <div>
          <label htmlFor="a-sup" className="label">Supplément de port (objet lourd, facultatif)</label>
          <input id="a-sup" type="text" inputMode="decimal" value={supplement} onChange={(e) => setSupplement(e.target.value)} className="champ" placeholder="Ex. 4,50" />
          <p className="text-xs text-stone-500 mt-1">Ajouté à tes frais de port pour cet article. Vérifie le prix selon le poids chez le transporteur.</p>
        </div>
        <div>
          <label htmlFor="a-img" className="label">Photo</label>
          <input key={cleFichier} id="a-img" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="block w-full text-sm text-stone-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-white/10 file:text-stone-200 hover:file:bg-white/20" />
        </div>
        <button type="submit" disabled={envoi || restant <= 0} className="btn-or w-full">
          {envoi ? "Publication en cours…" : "Publier l’article"}
        </button>
      </form>

      <div>
        <h2 className="font-serif text-2xl text-white mb-5">
          Mes articles <span className="text-stone-500 text-lg">({articles.length}/{LIMITE_ARTICLES})</span>
        </h2>
        {articles.length === 0 ? (
          <div className="carte p-12 text-center text-stone-400">Aucun article pour l’instant. Ajoutez le premier à gauche.</div>
        ) : (
          <ul className="carte divide-y divide-white/10">
            {articles.map((a) => (
              <li key={a.id} className="p-4 flex items-center gap-4">
                {a.image_url ? (
                  <img src={a.image_url} alt="" className="w-16 h-16 object-cover rounded-lg flex-shrink-0" />
                ) : (
                  <div className="w-16 h-16 bg-white/5 rounded-lg flex-shrink-0" />
                )}
                <div className="flex-grow min-w-0">
                  <p className="text-white truncate">{a.title}</p>
                  <p className="text-sm text-cyan-400">{formatPrix(a.price_cents)}</p>
                  {Array.isArray(a.variantes) && a.variantes.length > 0 && (
                    <p className="text-xs text-stone-500">Options : {a.variantes.join(", ")}</p>
                  )}
                  <span className={`text-xs ${a.status === "published" ? "text-emerald-400" : "text-stone-500"}`}>
                    {a.status === "published" ? "● En ligne" : "○ Masqué"}
                  </span>
                </div>
                <label className="text-xs text-stone-500 flex flex-col items-center">
                  Stock
                  <input
                    key={`${a.id}-${a.stock}`}
                    type="number"
                    min={0}
                    defaultValue={a.stock ?? 0}
                    onBlur={(e) => majStock(a, e.target.value)}
                    className="w-16 mt-1 bg-white/5 border border-white/20 rounded-lg px-2 py-1 text-white text-center"
                  />
                </label>
                <div className="flex flex-col items-end gap-1">
                  <button type="button" onClick={() => basculer(a)} className="text-sm text-stone-300 hover:text-cyan-400">
                    {a.status === "published" ? "Masquer" : "Remettre en ligne"}
                  </button>
                  <button type="button" onClick={() => supprimer(a)} className="btn-danger">Supprimer</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

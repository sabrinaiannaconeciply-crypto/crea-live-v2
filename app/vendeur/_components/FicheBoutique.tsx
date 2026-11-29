"use client";

import { useState } from "react";
import { supabase, envoyerFichier } from "../../../lib/supabase";
import type { Boutique } from "../../../lib/compte";

export const CATEGORIES = [
  "Vêtement",
  "Bijou",
  "Bougie",
  "Décoration",
  "Beauté & soin",
  "Accessoire",
  "Art & illustration",
  "Céramique",
  "Enfant",
  "Autre",
];

type Props = { userId: string; boutique: Boutique | null; onSaved: () => void };

/** La vitrine publique du créateur (table shops). */
export default function FicheBoutique({ userId, boutique, onSaved }: Props) {
  const [name, setName] = useState(boutique?.name || "");
  const [bio, setBio] = useState(boutique?.bio || "");
  const [city, setCity] = useState(boutique?.city || "");
  const [categorie, setCategorie] = useState(boutique?.categorie || "");
  const [instagram, setInstagram] = useState(boutique?.instagram || "");
  const [website, setWebsite] = useState(boutique?.website || "");
  const [logoUrl, setLogoUrl] = useState(boutique?.logo_url || "");
  const [logo, setLogo] = useState<File | null>(null);
  const [coverUrl, setCoverUrl] = useState(boutique?.cover_url || "");
  const [cover, setCover] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ texte: string; ok: boolean } | null>(null);

  const enregistrer = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (name.trim().length < 2) {
      setMessage({ texte: "Le nom de la boutique est obligatoire.", ok: false });
      return;
    }
    setSaving(true);
    try {
      let url = logoUrl;
      if (logo) url = await envoyerFichier(userId, "boutique", logo);
      let urlCover = coverUrl;
      if (cover) urlCover = await envoyerFichier(userId, "boutique", cover);

      const { error } = await supabase.from("shops").upsert(
        {
          id: userId,
          name: name.trim(),
          bio: bio.trim() || null,
          city: city.trim() || null,
          categorie: categorie || null,
          instagram: instagram.trim().replace(/^@/, "") || null,
          website: website.trim() || null,
          logo_url: url || null,
          // envoyée seulement si une couverture existe (colonne ajoutée par le script SQL)
          ...(urlCover ? { cover_url: urlCover } : {}),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );
      if (error) throw new Error(error.message);
      setLogoUrl(url);
      setLogo(null);
      setCoverUrl(urlCover);
      setCover(null);
      setMessage({ texte: "Votre vitrine est enregistrée.", ok: true });
      onSaved();
    } catch (err: any) {
      setMessage({ texte: err?.message || "Enregistrement impossible.", ok: false });
    } finally {
      setSaving(false);
    }
  };

  const apercu = logo ? URL.createObjectURL(logo) : logoUrl;
  const apercuCover = cover ? URL.createObjectURL(cover) : coverUrl;

  return (
    <form onSubmit={enregistrer} className="carte p-6 md:p-8 space-y-5 max-w-2xl">
      <div>
        <h2 className="font-serif text-2xl text-white">Ma vitrine</h2>
        <p className="text-sm text-stone-500 mt-1">Ces informations sont publiques, sur votre page créateur.</p>
      </div>
      {message && <div className={message.ok ? "alerte-ok" : "alerte-erreur"}>{message.texte}</div>}

      <div>
        <p className="label">Photo de couverture (en haut de ta page)</p>
        <div className="relative h-32 rounded-lg overflow-hidden border border-white/10 bg-gradient-to-r from-indigo-950 via-purple-950 to-sky-950">
          {apercuCover && <img src={apercuCover} alt="" className="w-full h-full object-cover rounded-none" />}
          <label className="btn-discret cursor-pointer absolute right-3 bottom-3 bg-black/70">
            {apercuCover ? "Changer la couverture" : "Ajouter une couverture"}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setCover(e.target.files?.[0] || null)} />
          </label>
        </div>
        <p className="text-xs text-stone-500 mt-1.5">Une photo large de ton atelier ou de tes créations (format paysage).</p>
      </div>

      <div className="flex items-center gap-5">
        {apercu ? (
          <img src={apercu} alt="Logo" className="w-20 h-20 rounded-full object-cover border border-cyan-400" />
        ) : (
          <div className="w-20 h-20 rounded-full bg-white/5 border border-white/20 flex items-center justify-center font-serif text-3xl text-white">
            {(name || "?").charAt(0).toUpperCase()}
          </div>
        )}
        <label className="btn-discret cursor-pointer">
          {apercu ? "Changer le logo" : "Ajouter un logo"}
          <input type="file" accept="image/*" className="hidden" onChange={(e) => setLogo(e.target.files?.[0] || null)} />
        </label>
      </div>

      <div>
        <label htmlFor="b-name" className="label">Nom de la boutique *</label>
        <input id="b-name" type="text" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} className="champ" />
      </div>
      <div>
        <label htmlFor="b-bio" className="label">Présentation</label>
        <textarea id="b-bio" rows={5} maxLength={800} value={bio} onChange={(e) => setBio(e.target.value)} className="champ" placeholder="Qui êtes-vous, que créez-vous, comment ?" />
        <p className="text-xs text-stone-400 mt-1 text-right">{bio.length}/800</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="b-city" className="label">Ville</label>
          <input id="b-city" type="text" value={city} onChange={(e) => setCity(e.target.value)} className="champ" />
        </div>
        <div>
          <label htmlFor="b-cat" className="label">Spécialité</label>
          <select id="b-cat" value={categorie} onChange={(e) => setCategorie(e.target.value)} className="champ">
            <option value="">—</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="b-ig" className="label">Instagram</label>
          <input id="b-ig" type="text" value={instagram} onChange={(e) => setInstagram(e.target.value)} className="champ" placeholder="@maboutique" />
        </div>
        <div>
          <label htmlFor="b-web" className="label">Site web</label>
          <input id="b-web" type="text" value={website} onChange={(e) => setWebsite(e.target.value)} className="champ" placeholder="www.monsite.be" />
        </div>
      </div>

      <button type="submit" disabled={saving} className="btn-or w-full">
        {saving ? "Enregistrement…" : "Enregistrer ma vitrine"}
      </button>
    </form>
  );
}

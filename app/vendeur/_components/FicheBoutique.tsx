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
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );
      if (error) throw new Error(error.message);
      setLogoUrl(url);
      setLogo(null);
      setMessage({ texte: "Votre vitrine est enregistrée.", ok: true });
      onSaved();
    } catch (err: any) {
      setMessage({ texte: err?.message || "Enregistrement impossible.", ok: false });
    } finally {
      setSaving(false);
    }
  };

  const apercu = logo ? URL.createObjectURL(logo) : logoUrl;

  return (
    <form onSubmit={enregistrer} className="carte p-6 md:p-8 space-y-5 max-w-2xl">
      <div>
        <h2 className="font-serif text-2xl text-amber-500">Ma vitrine</h2>
        <p className="text-sm text-stone-500 mt-1">Ces informations sont publiques, sur votre page créateur.</p>
      </div>
      {message && <div className={message.ok ? "alerte-ok" : "alerte-erreur"}>{message.texte}</div>}

      <div className="flex items-center gap-5">
        {apercu ? (
          <img src={apercu} alt="Logo" className="w-20 h-20 rounded-full object-cover border border-amber-500/50" />
        ) : (
          <div className="w-20 h-20 rounded-full bg-stone-900 border border-stone-700 flex items-center justify-center font-serif text-3xl text-amber-500">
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
        <p className="text-xs text-stone-600 mt-1 text-right">{bio.length}/800</p>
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

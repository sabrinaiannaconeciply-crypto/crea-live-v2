"use client";

import { useState } from "react";
import { supabase, envoyerFichier } from "../../../lib/supabase";
import type { Boutique } from "../../../lib/compte";
import { FRAIS_DEFAUT } from "../../../lib/livraison";
import { prixEnCentimes } from "../../../lib/format";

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
  const b: any = boutique || {};
  const euros = (c: any, d: number) => ((Number.isInteger(c) ? c : d) / 100).toFixed(2).replace(".", ",");
  const [fraisPoint, setFraisPoint] = useState(euros(b.frais_point_cents, FRAIS_DEFAUT.point));
  const [fraisDomicile, setFraisDomicile] = useState(euros(b.frais_domicile_cents, FRAIS_DEFAUT.domicile));
  const [retrait, setRetrait] = useState<boolean>(!!b.retrait_sur_place);
  const [adresseBoutique, setAdresseBoutique] = useState<string>(b.adresse_boutique || "");
  const [coverUrl, setCoverUrl] = useState(boutique?.cover_url || "");
  const [statut, setStatut] = useState<string>(b.statut_vendeur || "");
  const [numeroEntreprise, setNumeroEntreprise] = useState<string>(b.numero_entreprise || "");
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
    const centsPoint = fraisPoint.trim() === "0" ? 0 : prixEnCentimes(fraisPoint);
    const centsDomicile = fraisDomicile.trim() === "0" ? 0 : prixEnCentimes(fraisDomicile);
    if (centsPoint === null || centsDomicile === null) {
      setMessage({ texte: "Indique des frais de port valides (ex. 5,40).", ok: false });
      return;
    }
    if (retrait && adresseBoutique.trim().length < 8) {
      setMessage({ texte: "Pour le retrait sur place, indique l’adresse complète de ta boutique.", ok: false });
      return;
    }
    if (!statut) {
      setMessage({ texte: "Indique si tu vends en tant que particulier ou professionnel.", ok: false });
      return;
    }
    if (statut === "professionnel" && numeroEntreprise.trim().length < 9) {
      setMessage({ texte: "Indique ton numéro d’entreprise (BCE).", ok: false });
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
          frais_point_cents: centsPoint,
          frais_domicile_cents: centsDomicile,
          retrait_sur_place: retrait,
          adresse_boutique: adresseBoutique.trim() || null,
          statut_vendeur: statut,
          numero_entreprise: statut === "professionnel" ? numeroEntreprise.trim() : null,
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
        <p className="label">1. Photo de couverture (la grande image en haut de ta page)</p>
        <div className="relative h-32 rounded-lg overflow-hidden border border-white/10 bg-gradient-to-r from-indigo-950 via-purple-950 to-sky-950">
          {apercuCover && <img src={apercuCover} alt="" className="w-full h-full object-cover rounded-none" />}
          <label className="btn-or cursor-pointer absolute right-3 bottom-3 px-4 py-2 text-xs">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" strokeLinejoin="round" /><circle cx="12" cy="13" r="3.5" /></svg>
            {apercuCover ? "Changer la couverture" : "Importer une photo de couverture"}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setCover(e.target.files?.[0] || null)} />
          </label>
        </div>
        <p className="text-xs text-stone-500 mt-1.5">Une photo large de ton atelier ou de tes créations (format paysage).</p>
      </div>

      <p className="label">2. Ton logo ou ta photo de profil (le rond sur ta page)</p>
      <div className="flex flex-wrap items-center gap-5 -mt-3">
        {apercu ? (
          <img src={apercu} alt="Logo" className="w-20 h-20 rounded-full object-cover border border-cyan-400" />
        ) : (
          <div className="w-20 h-20 rounded-full bg-white/5 border border-white/20 flex items-center justify-center font-serif text-3xl text-white">
            {(name || "?").charAt(0).toUpperCase()}
          </div>
        )}
        <label className="btn-or cursor-pointer px-4 py-2.5 text-xs">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" strokeLinejoin="round" /><circle cx="12" cy="13" r="3.5" /></svg>
          {apercu ? "Changer mon logo / ma photo" : "Importer mon logo ou ma photo"}
          <input type="file" accept="image/*" className="hidden" onChange={(e) => setLogo(e.target.files?.[0] || null)} />
        </label>
        <p className="text-xs text-stone-500 w-full">JPG ou PNG, de préférence carré. N’oublie pas de cliquer sur « Enregistrer ma vitrine » en bas.</p>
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

      <div className="border-t border-white/10 pt-5 space-y-3">
        <h3 className="font-serif uppercase text-xl text-cyan-400">Je vends en tant que… *</h3>
        <p className="text-sm text-stone-400">Obligatoire : c’est affiché sur ta page, car les droits des clients en dépendent.</p>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            { v: "particulier", t: "Particulier", d: "Je n’ai pas de numéro d’entreprise." },
            { v: "professionnel", t: "Professionnel", d: "J’ai un numéro d’entreprise (BCE)." },
          ].map((o) => (
            <label
              key={o.v}
              className={`border rounded-2xl p-4 cursor-pointer transition ${
                statut === o.v ? "border-cyan-400 bg-cyan-400/10" : "border-white/10 hover:border-white/25"
              }`}
            >
              <input type="radio" name="statut" value={o.v} checked={statut === o.v} onChange={() => setStatut(o.v)} className="sr-only" />
              <p className={`font-bold ${statut === o.v ? "text-cyan-400" : "text-white"}`}>{o.t}</p>
              <p className="text-xs text-stone-400">{o.d}</p>
            </label>
          ))}
        </div>
        {statut === "professionnel" && (
          <div>
            <label htmlFor="b-bce" className="label">Numéro d’entreprise (BCE)</label>
            <input id="b-bce" type="text" value={numeroEntreprise} onChange={(e) => setNumeroEntreprise(e.target.value)} className="champ" placeholder="BE 0123.456.789" maxLength={20} />
          </div>
        )}
      </div>

      <div className="border-t border-white/10 pt-5 space-y-4">
        <div>
          <h3 className="font-serif uppercase text-xl text-cyan-400">Livraison</h3>
          <p className="text-sm text-stone-400 mt-1">
            Tes frais de port, payés par le client et reversés avec ta vente pour payer ton étiquette. Pas de commission dessus.
            Tarifs bpost 2026 en ligne (0-2 kg) : point poste 5,40 €, domicile 7,10 €.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="b-fp" className="label">Point poste / point colis (€)</label>
            <input id="b-fp" type="text" inputMode="decimal" value={fraisPoint} onChange={(e) => setFraisPoint(e.target.value)} className="champ" />
          </div>
          <div>
            <label htmlFor="b-fd" className="label">Livraison à domicile (€)</label>
            <input id="b-fd" type="text" inputMode="decimal" value={fraisDomicile} onChange={(e) => setFraisDomicile(e.target.value)} className="champ" />
          </div>
        </div>
        <label className="flex items-start gap-3 text-sm text-stone-300 cursor-pointer">
          <input type="checkbox" checked={retrait} onChange={(e) => setRetrait(e.target.checked)} className="mt-1 accent-cyan-400" />
          <span>J’ai une boutique ou un atelier : les clients peuvent venir chercher leur commande gratuitement.</span>
        </label>
        <div>
          <label htmlFor="b-adr" className="label">Adresse de la boutique (affichée sur ton profil)</label>
          <input id="b-adr" type="text" value={adresseBoutique} onChange={(e) => setAdresseBoutique(e.target.value)} className="champ" placeholder="Rue, numéro, code postal, ville" />
          <p className="text-xs text-stone-500 mt-1.5">Facultatif. Laisse vide si tu travailles chez toi et ne reçois pas de clients.</p>
        </div>
      </div>

      <button type="submit" disabled={saving} className="btn-or w-full">
        {saving ? "Enregistrement…" : "Enregistrer ma vitrine"}
      </button>
    </form>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { chargerProfil, Role } from "../../lib/compte";

export default function ProfilPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("client");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [sellerStatus, setSellerStatus] = useState("particulier");
  const [vatNumber, setVatNumber] = useState("");
  const [nouveauMdp, setNouveauMdp] = useState("");
  const [message, setMessage] = useState<{ texte: string; ok: boolean } | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/connexion?redirect=/profil");
        return;
      }
      setUserId(user.id);
      setEmail(user.email || "");
      const profile = await chargerProfil(user);
      if (profile) {
        setRole(profile.role === "vendeur" ? "vendeur" : "client");
        setFullName(profile.full_name || "");
        setPhone(profile.phone || "");
        setBirthDate(profile.birth_date || "");
        setAddress(profile.address || "");
        setPostalCode(profile.postal_code || "");
        setCity(profile.city || "");
        setSellerStatus(profile.seller_status || "particulier");
        setVatNumber(profile.vat_number || "");
      }
      setLoading(false);
    };
    load();
  }, [router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setMessage(null);

    if (role === "vendeur" && (!phone.trim() || !birthDate || !address.trim() || !postalCode.trim() || !city.trim())) {
      setMessage({ texte: "Pour vendre, remplissez le téléphone, la date de naissance et l’adresse complète.", ok: false });
      return;
    }

    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim() || null,
        phone: phone.trim() || null,
        birth_date: birthDate || null,
        address: address.trim() || null,
        postal_code: postalCode.trim() || null,
        city: city.trim() || null,
        seller_status: role === "vendeur" ? sellerStatus : null,
        vat_number: role === "vendeur" && sellerStatus === "professionnel" ? vatNumber.trim() || null : null,
      })
      .eq("id", userId);
    setSaving(false);

    if (error) {
      setMessage({ texte: "Enregistrement impossible : " + error.message, ok: false });
    } else {
      setMessage({ texte: "Vos informations sont enregistrées.", ok: true });
      window.dispatchEvent(new Event("profilUpdate"));
    }
  };

  const changerMotDePasse = async () => {
    setMessage(null);
    if (nouveauMdp.length < 8) {
      setMessage({ texte: "Le nouveau mot de passe doit contenir au moins 8 caractères.", ok: false });
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: nouveauMdp });
    setNouveauMdp("");
    setMessage(error ? { texte: error.message, ok: false } : { texte: "Mot de passe modifié.", ok: true });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  if (loading) {
    return <p className="text-stone-500 text-center py-24">Chargement de votre profil…</p>;
  }

  return (
    <main className="conteneur py-16 max-w-2xl">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="titre-page">Mon compte</h1>
          <p className="text-stone-400 mt-2">
            {email} · <span className="text-amber-500">{role === "vendeur" ? "Créateur" : "Acheteur"}</span>
          </p>
        </div>
        <button type="button" onClick={handleLogout} className="btn-discret">Se déconnecter</button>
      </div>

      {message && <div className={`${message.ok ? "alerte-ok" : "alerte-erreur"} mb-6`}>{message.texte}</div>}

      {role === "client" && (
        <div className="carte p-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-amber-500/30">
          <div>
            <p className="font-serif text-2xl text-amber-500">Vous créez vous-même ?</p>
            <p className="text-sm text-stone-400">Ouvrez votre boutique sur l’Avenue en quelques minutes.</p>
          </div>
          <Link href="/vendeur" className="btn-or whitespace-nowrap">Devenir créateur</Link>
        </div>
      )}

      <form onSubmit={handleSave} className="carte p-8 space-y-5">
        <div>
          <h2 className="font-serif text-2xl text-amber-500">Informations personnelles</h2>
          <p className="text-sm text-stone-500 mt-1">
            Ces informations restent privées.
            {role === "vendeur" && " Elles sont obligatoires pour recevoir vos paiements."}
          </p>
        </div>

        <div>
          <label htmlFor="fullName" className="label">Prénom et nom</label>
          <input id="fullName" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="champ" autoComplete="name" />
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="phone" className="label">Téléphone</label>
            <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="champ" autoComplete="tel" />
          </div>
          <div>
            <label htmlFor="birthDate" className="label">Date de naissance</label>
            <input id="birthDate" type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="champ [color-scheme:dark]" />
          </div>
        </div>

        <div>
          <label htmlFor="address" className="label">Adresse (rue et numéro)</label>
          <input id="address" type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="champ" autoComplete="street-address" />
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="postalCode" className="label">Code postal</label>
            <input id="postalCode" type="text" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className="champ" autoComplete="postal-code" />
          </div>
          <div>
            <label htmlFor="city" className="label">Ville</label>
            <input id="city" type="text" value={city} onChange={(e) => setCity(e.target.value)} className="champ" autoComplete="address-level2" />
          </div>
        </div>

        {role === "vendeur" && (
          <>
            <div>
              <label htmlFor="sellerStatus" className="label">Je vends en tant que</label>
              <select id="sellerStatus" value={sellerStatus} onChange={(e) => setSellerStatus(e.target.value)} className="champ">
                <option value="particulier">Particulier</option>
                <option value="professionnel">Professionnel (entreprise ou indépendant)</option>
              </select>
            </div>
            {sellerStatus === "professionnel" && (
              <div>
                <label htmlFor="vat" className="label">Numéro d’entreprise ou de TVA</label>
                <input id="vat" type="text" value={vatNumber} onChange={(e) => setVatNumber(e.target.value)} className="champ" placeholder="BE0123.456.789" />
              </div>
            )}
          </>
        )}

        <button type="submit" disabled={saving} className="btn-or w-full">
          {saving ? "Enregistrement…" : "Enregistrer"}
        </button>
      </form>

      <div className="carte p-8 mt-8 space-y-4">
        <h2 className="font-serif text-2xl text-amber-500">Mot de passe</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <input type="password" value={nouveauMdp} onChange={(e) => setNouveauMdp(e.target.value)} placeholder="Nouveau mot de passe" autoComplete="new-password" className="champ" />
          <button type="button" onClick={changerMotDePasse} className="btn-contour whitespace-nowrap">Modifier</button>
        </div>
      </div>

      {role === "vendeur" && (
        <Link href="/vendeur" className="inline-block mt-8 text-sm font-semibold text-amber-500 hover:text-amber-400">
          ← Retour à mon espace créateur
        </Link>
      )}
    </main>
  );
}

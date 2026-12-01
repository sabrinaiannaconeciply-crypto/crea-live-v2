"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type Role = "client" | "vendeur";

export default function InscriptionPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("client");
  const [fullName, setFullName] = useState("");
  const [shopName, setShopName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cgu, setCgu] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ texte: string; ok: boolean } | null>(null);
  const [envoye, setEnvoye] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("role") === "vendeur") setRole("vendeur");
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (password.length < 8) {
      setMessage({ texte: "Le mot de passe doit contenir au moins 8 caractères.", ok: false });
      return;
    }
    if (role === "vendeur" && shopName.trim().length < 2) {
      setMessage({ texte: "Donnez un nom à votre boutique.", ok: false });
      return;
    }
    if (!cgu) {
      setMessage({ texte: "Merci d’accepter les conditions d’utilisation.", ok: false });
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/connexion`,
        // Ces infos servent à créer automatiquement le profil et la boutique (voir supabase/schema.sql)
        data: {
          role,
          full_name: fullName.trim(),
          shop_name: role === "vendeur" ? shopName.trim() : null,
          // Trace de l'acceptation des règles (date)
          cgu_acceptees_le: new Date().toISOString(),
          ...(role === "vendeur" ? { charte_acceptee_le: new Date().toISOString() } : {}),
        },
      },
    });
    setLoading(false);

    if (error) {
      setMessage({
        texte: error.message.includes("registered")
          ? "Un compte existe déjà avec cet e-mail. Connectez-vous."
          : error.message,
        ok: false,
      });
      return;
    }

    // Si la confirmation par e-mail est désactivée dans Supabase, on est déjà connecté.
    if (data.session) {
      router.push(role === "vendeur" ? "/vendeur" : "/profil");
      return;
    }
    setEnvoye(true);
  };

  if (envoye) {
    return (
      <main className="conteneur py-20 flex justify-center">
        <div className="carte w-full max-w-md p-10 text-center">
          <p className="text-5xl mb-4">✉️</p>
          <h1 className="font-serif text-3xl text-white mb-4">Vérifiez vos e-mails</h1>
          <p className="text-stone-400">
            Nous avons envoyé un lien de confirmation à <span className="text-white">{email}</span>.
            Cliquez dessus puis connectez-vous
            {role === "vendeur" ? " pour terminer la création de votre boutique." : "."}
          </p>
          <Link href="/connexion" className="btn-or mt-8">Aller à la connexion</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="conteneur py-16 flex justify-center">
      <div className="w-full max-w-lg">
        <h1 className="titre-page text-center">Créer un compte</h1>
        <p className="sous-titre text-center mb-10">Rejoignez l’Avenue des Créateurs.</p>

        {/* Choix du type de compte */}
        <div className="grid grid-cols-2 gap-4 mb-8" role="radiogroup" aria-label="Type de compte">
          {[
            { v: "client" as Role, t: "J’achète", d: "Je découvre et commande des créations." },
            { v: "vendeur" as Role, t: "Je vends", d: "J’ouvre ma boutique de créateur." },
          ].map((o) => (
            <button
              key={o.v}
              type="button"
              role="radio"
              aria-checked={role === o.v}
              onClick={() => setRole(o.v)}
              className={`carte p-5 text-left transition ${
                role === o.v ? "border-cyan-400 bg-cyan-400/10" : "hover:border-white/25"
              }`}
            >
              <p className={`font-serif text-2xl ${role === o.v ? "text-cyan-400" : "text-white"}`}>{o.t}</p>
              <p className="text-sm text-stone-400 mt-1">{o.d}</p>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="carte p-8 space-y-5">
          {message && <div className={message.ok ? "alerte-ok" : "alerte-erreur"}>{message.texte}</div>}

          <div>
            <label htmlFor="fullName" className="label">Prénom et nom</label>
            <input id="fullName" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required autoComplete="name" className="champ" />
          </div>

          {role === "vendeur" && (
            <div>
              <label htmlFor="shopName" className="label">Nom de votre boutique</label>
              <input id="shopName" type="text" maxLength={60} value={shopName} onChange={(e) => setShopName(e.target.value)} className="champ" placeholder="Ex. : Les Bougies de Léa" />
              <p className="text-xs text-stone-500 mt-1.5">Vous pourrez le modifier plus tard.</p>
            </div>
          )}

          <div>
            <label htmlFor="email" className="label">E-mail</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" className="champ" placeholder="votre@email.com" />
          </div>

          <div>
            <label htmlFor="password" className="label">Mot de passe (8 caractères minimum)</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete="new-password" className="champ" placeholder="••••••••" />
          </div>

          <label className="flex items-start gap-3 text-sm text-stone-400 cursor-pointer">
            <input type="checkbox" checked={cgu} onChange={(e) => setCgu(e.target.checked)} className="mt-1 accent-cyan-400" />
            <span>
              J’accepte les{" "}
              <a href="/conditions" target="_blank" className="underline hover:text-cyan-400">conditions générales</a>
              {role === "vendeur" ? (
                <>
                  , la{" "}
                  <a href="/charte" target="_blank" className="underline hover:text-cyan-400">charte des créateurs</a> (pas de
                  copies de marques, pas de nourriture, pas d’objets dangereux) et la commission de 5 % sur chaque vente
                </>
              ) : (
                ""
              )}
              .
            </span>
          </label>

          <button type="submit" disabled={loading} className="btn-or w-full">
            {loading ? "Création…" : role === "vendeur" ? "Créer ma boutique" : "Créer mon compte"}
          </button>
        </form>

        <p className="text-center text-sm text-stone-400 mt-6">
          Déjà un compte ?{" "}
          <Link href="/connexion" className="text-cyan-400 hover:text-cyan-400">Se connecter</Link>
        </p>
      </div>
    </main>
  );
}

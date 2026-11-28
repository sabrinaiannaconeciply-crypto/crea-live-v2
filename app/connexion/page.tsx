"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { chargerProfil } from "../../lib/compte";

export default function ConnexionPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ texte: string; ok: boolean } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) {
      setLoading(false);
      setMessage({
        texte: error?.message.includes("confirmed")
          ? "Votre e-mail n’est pas encore confirmé. Cliquez sur le lien reçu par e-mail."
          : "E-mail ou mot de passe incorrect.",
        ok: false,
      });
      return;
    }

    // Redirige vers la page demandée (?redirect=/vendeur) ou selon le type de compte
    const redirect = new URLSearchParams(window.location.search).get("redirect");
    if (redirect && redirect.startsWith("/") && !redirect.startsWith("//")) {
      router.push(redirect);
      return;
    }
    const profil = await chargerProfil(data.user);
    router.push(profil?.role === "vendeur" ? "/vendeur" : "/profil");
  };

  const motDePasseOublie = async () => {
    if (!email.trim()) {
      setMessage({ texte: "Indiquez d’abord votre e-mail ci-dessus.", ok: false });
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/profil`,
    });
    setMessage(
      error
        ? { texte: error.message, ok: false }
        : { texte: "Un e-mail de réinitialisation vient de vous être envoyé.", ok: true }
    );
  };

  return (
    <main className="conteneur py-20 flex justify-center">
      <div className="w-full max-w-md">
        <h1 className="titre-page text-center mb-10">Connexion</h1>

        <form onSubmit={handleSubmit} className="carte p-8 space-y-5">
          {message && <div className={message.ok ? "alerte-ok" : "alerte-erreur"}>{message.texte}</div>}

          <div>
            <label htmlFor="email" className="label">E-mail</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" className="champ" placeholder="votre@email.com" />
          </div>
          <div>
            <label htmlFor="password" className="label">Mot de passe</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" className="champ" placeholder="••••••••" />
          </div>

          <button type="submit" disabled={loading} className="btn-or w-full">
            {loading ? "Connexion…" : "Se connecter"}
          </button>

          <button type="button" onClick={motDePasseOublie} className="block mx-auto text-sm text-stone-500 hover:text-amber-500 transition">
            Mot de passe oublié ?
          </button>
        </form>

        <div className="carte p-6 mt-6 text-center">
          <p className="text-stone-400 text-sm mb-4">Pas encore de compte ?</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/inscription" className="btn-discret">Créer un compte acheteur</Link>
            <Link href="/inscription?role=vendeur" className="btn-discret border-amber-500/60 text-amber-500">Ouvrir ma boutique</Link>
          </div>
        </div>
      </div>
    </main>
  );
}

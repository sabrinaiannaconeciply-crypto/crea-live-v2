"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function ConnexionPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage(error.message);
      else setMessage("Connexion réussie !");
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setMessage(error.message);
      else setMessage("Compte créé ! Vérifiez vos e-mails pour confirmer.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans flex flex-col">
      <header className="bg-black border-b border-stone-800 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-widest text-amber-500 uppercase">
            Avenue des <span className="text-white">Créateurs</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide">
            <Link href="/" className="text-stone-300 hover:text-amber-400 transition">Accueil</Link>
            <Link href="/boutique" className="text-stone-300 hover:text-amber-400 transition">Boutique</Link>
            <Link href="/vendeur" className="text-stone-300 hover:text-amber-400 transition">Espace Vendeur</Link>
            <Link href="/live" className="text-stone-300 hover:text-amber-400 transition">Espace Vidéo</Link>
          </nav>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center px-6">
        <div className="w-full max-w-md bg-stone-950 p-8 rounded-3xl border border-stone-800 shadow-2xl">
          <h1 className="text-3xl font-serif text-amber-500 text-center mb-8">
            {isLogin ? "Connexion" : "Créer un compte"}
          </h1>

          {message && (
            <div className={`p-4 mb-6 rounded-lg text-sm ${message.includes("réussie") || message.includes("créé") ? "bg-green-900/50 text-green-400 border border-green-800" : "bg-red-900/50 text-red-400 border border-red-800"}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-stone-400 mb-1">E-mail</label>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
                className="w-full bg-stone-900 border border-stone-700 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500 transition"
                placeholder="votre@email.com"
              />
            </div>
            <div>
              <label className="block text-sm text-stone-400 mb-1">Mot de passe</label>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                className="w-full bg-stone-900 border border-stone-700 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500 transition"
                placeholder="••••••••"
              />
            </div>
            
            <button 
              type="submit" 
              disabled={loading} 
              className="w-full bg-amber-500 text-black font-bold py-3 rounded-xl hover:bg-amber-400 transition mt-6 disabled:opacity-50"
            >
              {loading ? "Chargement..." : (isLogin ? "Se connecter" : "S'inscrire")}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button 
              onClick={() => { setIsLogin(!isLogin); setMessage(""); }} 
              className="text-sm text-stone-400 hover:text-amber-500 transition"
            >
              {isLogin ? "Pas encore de compte ? S'inscrire" : "Déjà un compte ? Se connecter"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";

export default function VendeurPage() {
  return (
    <div className="min-h-screen bg-black text-white font-sans">
      <header className="bg-black border-b border-stone-800 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-widest text-amber-500 uppercase">
            Avenue des <span className="text-white">Créateurs</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide">
            <Link href="/" className="text-stone-300 hover:text-amber-400 transition">Accueil</Link>
            <Link href="/boutique" className="text-stone-300 hover:text-amber-400 transition">Boutique</Link>
            <Link href="/vendeur" className="text-amber-500 font-bold">Espace Vendeur</Link>
            <Link href="/live" className="text-stone-300 hover:text-amber-400 transition">Espace Vidéo</Link>
            <Link href="/connexion" className="border border-amber-500 text-amber-500 px-5 py-2 rounded-full hover:bg-amber-500 hover:text-black transition">
              Connexion
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-serif text-amber-500 mb-8">Espace Vendeur</h1>
        <div className="bg-stone-950 p-8 rounded-2xl border border-stone-800">
          <p className="text-stone-400 mb-6">Bienvenue dans votre espace de gestion. Ici, vous pourrez bientôt ajouter vos produits et suivre vos ventes.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-stone-900 p-6 rounded-xl border border-stone-800">
              <h2 className="text-lg font-bold text-white mb-2">Mes Articles</h2>
              <p className="text-stone-400 text-sm mb-4">Gérez votre catalogue de 15 articles.</p>
              <button className="bg-amber-500 text-black font-bold py-2 px-6 rounded-lg hover:bg-amber-400 transition">Voir mes articles</button>
            </div>
            <div className="bg-stone-900 p-6 rounded-xl border border-stone-800">
              <h2 className="text-lg font-bold text-white mb-2">Mes Ventes</h2>
              <p className="text-stone-400 text-sm mb-4">Suivez vos commandes et vos revenus.</p>
              <button className="bg-amber-500 text-black font-bold py-2 px-6 rounded-lg hover:bg-amber-400 transition">Voir mes ventes</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

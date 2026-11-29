import Link from "next/link";
import { Logo } from "./Header";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-black text-white mt-24">
      <img src="/da/splash-jaune.svg" alt="" aria-hidden="true" className="absolute -right-24 -top-24 w-80 opacity-90 rounded-none pointer-events-none" />
      <img src="/da/splash-cyan.svg" alt="" aria-hidden="true" className="absolute -left-20 -bottom-28 w-64 opacity-70 rounded-none pointer-events-none" />
      <div className="relative conteneur py-14 grid gap-10 md:grid-cols-3 text-sm">
        <div>
          <Logo taille="text-3xl" />
          <p className="font-serif text-yellow-400 text-lg mt-5 -rotate-1">Créer · Vendre · Partager</p>
          <p className="text-white/60 mt-2">La plateforme qui met les créateurs en lumière.</p>
        </div>
        <div className="flex flex-col gap-2.5">
          <p className="font-serif text-xl mb-1">Acheter</p>
          <Link href="/boutique" className="text-white/70 hover:text-yellow-400 transition">La boutique</Link>
          <Link href="/live" className="text-white/70 hover:text-yellow-400 transition">Les vidéos</Link>
          <Link href="/panier" className="text-white/70 hover:text-yellow-400 transition">Mon panier</Link>
        </div>
        <div className="flex flex-col gap-2.5">
          <p className="font-serif text-xl mb-1">Vendre</p>
          <Link href="/inscription?role=vendeur" className="text-white/70 hover:text-yellow-400 transition">Ouvrir ma boutique</Link>
          <Link href="/vendeur" className="text-white/70 hover:text-yellow-400 transition">Espace créateur</Link>
          <Link href="/connexion" className="text-white/70 hover:text-yellow-400 transition">Connexion</Link>
        </div>
      </div>
      <p className="relative text-center text-xs text-white/40 pb-8">
        © {new Date().getFullYear()} Avenue des Créateurs — Tous droits réservés
      </p>
    </footer>
  );
}

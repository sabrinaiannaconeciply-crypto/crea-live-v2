import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-stone-800 mt-20">
      <div className="conteneur py-10 grid gap-8 md:grid-cols-3 text-sm">
        <div>
          <p className="font-serif text-lg tracking-[0.2em] text-amber-500 uppercase">
            Avenue des Créateurs
          </p>
          <p className="text-stone-500 mt-2">La plateforme qui met les créateurs en lumière.</p>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-stone-300 font-medium mb-1">Acheter</p>
          <Link href="/boutique" className="text-stone-500 hover:text-amber-500 transition">La boutique</Link>
          <Link href="/live" className="text-stone-500 hover:text-amber-500 transition">Les vidéos</Link>
          <Link href="/panier" className="text-stone-500 hover:text-amber-500 transition">Mon panier</Link>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-stone-300 font-medium mb-1">Vendre</p>
          <Link href="/inscription?role=vendeur" className="text-stone-500 hover:text-amber-500 transition">Ouvrir ma boutique</Link>
          <Link href="/vendeur" className="text-stone-500 hover:text-amber-500 transition">Espace créateur</Link>
          <Link href="/connexion" className="text-stone-500 hover:text-amber-500 transition">Connexion</Link>
        </div>
      </div>
      <p className="text-center text-xs text-stone-600 pb-8">
        © {new Date().getFullYear()} Avenue des Créateurs — Tous droits réservés
      </p>
    </footer>
  );
}

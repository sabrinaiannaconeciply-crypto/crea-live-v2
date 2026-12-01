import Link from "next/link";
import LogoBadge from "./LogoBadge";

const ATOUTS = [
  { t: "Livraison rapide", d: "Belgique, France, Lux., Pays-Bas", c: "bg-cyan-400" },
  { t: "Paiement sécurisé", d: "Carte & Bancontact", c: "bg-blue-500" },
  { t: "Créateurs indépendants", d: "Soutenez les talents", c: "bg-violet-500" },
  { t: "Vidéos shopping", d: "Regardez, achetez", c: "bg-pink-500" },
  { t: "Mode responsable", d: "Des créations durables", c: "bg-green-500" },
];

export default function Footer() {
  return (
    <footer className="relative bg-[#0b0b0b] text-white mt-20">
      <div className="raye" />
      <div className="conteneur grid grid-cols-2 md:grid-cols-5 gap-y-2 border-b border-white/10 py-4">
        {ATOUTS.map((a) => (
          <div key={a.t} className="flex items-start gap-2.5 py-2 pr-3">
            <span className={`w-3 h-3 mt-1 rounded-full flex-shrink-0 ${a.c}`} aria-hidden="true" />
            <div>
              <p className="text-sm font-bold leading-tight">{a.t}</p>
              <p className="text-xs text-stone-400">{a.d}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="conteneur py-10 grid gap-8 md:grid-cols-4 text-sm">
        <div>
          <div className="flex items-center gap-4">
            <LogoBadge taille={110} />
            <p className="text-stone-400">La plateforme qui met les créateurs en lumière.</p>
          </div>
        </div>
        <div className="flex flex-col gap-2.5">
          <p className="font-serif uppercase text-lg mb-1">Acheter</p>
          <Link href="/boutique" className="text-stone-400 hover:text-cyan-400 transition">La boutique</Link>
          <Link href="/live" className="text-stone-400 hover:text-cyan-400 transition">Les vidéos</Link>
          <Link href="/createurs" className="text-stone-400 hover:text-cyan-400 transition">Les créateurs</Link>
          <Link href="/panier" className="text-stone-400 hover:text-cyan-400 transition">Mon panier</Link>
        </div>
        <div className="flex flex-col gap-2.5">
          <p className="font-serif uppercase text-lg mb-1">Vendre</p>
          <Link href="/inscription?role=vendeur" className="text-stone-400 hover:text-cyan-400 transition">Ouvrir ma boutique</Link>
          <Link href="/vendeur" className="text-stone-400 hover:text-cyan-400 transition">Ma boutique</Link>
          <Link href="/connexion" className="text-stone-400 hover:text-cyan-400 transition">Connexion</Link>
        </div>
        <div className="flex flex-col gap-2.5">
          <p className="font-serif uppercase text-lg mb-1">Infos et règles</p>
          <Link href="/conditions" className="text-stone-400 hover:text-cyan-400 transition">Conditions générales</Link>
          <Link href="/charte" className="text-stone-400 hover:text-cyan-400 transition">Charte des créateurs</Link>
          <Link href="/confidentialite" className="text-stone-400 hover:text-cyan-400 transition">Confidentialité et mentions légales</Link>
          <a href="mailto:avenuedescreateurs.be@gmail.com" className="text-stone-400 hover:text-cyan-400 transition">Nous contacter</a>
        </div>
      </div>
      <p className="text-center text-xs text-stone-500 pb-8 px-4">
        © {new Date().getFullYear()} Avenue des Créateurs —{" "}
        <Link href="/conditions" className="hover:text-cyan-400">Conditions générales</Link> ·{" "}
        <Link href="/charte" className="hover:text-cyan-400">Charte des créateurs</Link> ·{" "}
        <Link href="/confidentialite" className="hover:text-cyan-400">Confidentialité et mentions légales</Link>
      </p>
    </footer>
  );
}

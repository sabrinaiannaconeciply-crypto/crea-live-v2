import Link from "next/link";

export type Bulle = {
  titre: string;
  texte: string;
  lien: string;
  href: string;
  couleur: string; // ex. "#EC4899"
  rotation: string; // ex. "-3deg"
};

// Petites bulles qui s'intercalent entre les produits de la boutique.
// Modifiez, ajoutez ou supprimez librement des bulles ici.
export const BULLES: Bulle[] = [
  { titre: "Trouve ta pépite par ici ✨", texte: "Des pièces uniques, faites main.", lien: "Nouveautés →", href: "/boutique", couleur: "#EC4899", rotation: "-3deg" },
  { titre: "Envie de bougies ?", texte: "Parfums maison, cire naturelle.", lien: "C’est par là →", href: "/boutique?categorie=Bougie", couleur: "#22C55E", rotation: "2.5deg" },
  { titre: "Un cadeau qui a du sens 🎁", texte: "Soutiens un créateur près de chez toi.", lien: "Voir les bijoux →", href: "/boutique?categorie=Bijou", couleur: "#8B5CF6", rotation: "-2deg" },
  { titre: "Vu en vidéo ▶", texte: "Les créateurs te montrent leurs pièces.", lien: "Voir les vidéos →", href: "/live", couleur: "#22D3EE", rotation: "2deg" },
];

export default function BulleSpray({ bulle }: { bulle: Bulle }) {
  return (
    <div className="flex items-center justify-center p-2 col-span-2 sm:col-span-1">
      <div
        className="bulle-spray"
        style={{ ["--c" as any]: bulle.couleur, ["--c-doux" as any]: bulle.couleur + "40", transform: `rotate(${bulle.rotation})` }}
      >
        <p className="font-serif uppercase text-lg md:text-xl leading-tight" style={{ color: bulle.couleur }}>
          {bulle.titre}
        </p>
        <p className="text-sm text-stone-200 mt-2">{bulle.texte}</p>
        <Link
          href={bulle.href}
          className="inline-block mt-3 text-xs font-bold uppercase text-black px-3 py-1.5 rounded-full"
          style={{ backgroundColor: bulle.couleur }}
        >
          {bulle.lien}
        </Link>
        <span
          aria-hidden="true"
          className="absolute -bottom-3 left-10 w-5 h-5 bg-black rotate-45"
          style={{ borderRight: `3px solid ${bulle.couleur}`, borderBottom: `3px solid ${bulle.couleur}` }}
        />
      </div>
    </div>
  );
}

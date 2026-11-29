import Link from "next/link";
import type { Boutique, Profil } from "../../../lib/compte";

export type Onglet = "boutique" | "articles" | "videos" | "ventes";

type Props = {
  boutique: Boutique | null;
  profil: Profil | null;
  nbArticles: number;
  nbVideos: number;
  onAller: (o: Onglet) => void;
};

/** Le parcours d'ouverture de boutique, étape par étape. */
export default function Parcours({ boutique, profil, nbArticles, nbVideos, onAller }: Props) {
  const etapes = [
    {
      t: "Créer mon compte créateur",
      d: "C’est fait, bienvenue !",
      ok: true,
    },
    {
      t: "Présenter ma boutique",
      d: "Logo, présentation, ville : ce que les clients voient sur votre page.",
      ok: !!(boutique?.name && boutique?.bio && boutique?.logo_url),
      action: () => onAller("boutique"),
      cta: "Compléter ma vitrine",
    },
    {
      t: "Mes informations de vendeur",
      d: "Téléphone, adresse, statut : privé, nécessaire pour être payé.",
      ok: !!(profil?.phone && profil?.address && profil?.city && profil?.birth_date),
      href: "/profil",
      cta: "Remplir mes infos",
    },
    {
      t: "Publier ma première création",
      d: "Un article en boutique ou une vidéo shoppable.",
      ok: nbArticles + nbVideos > 0,
      action: () => onAller(nbArticles === 0 ? "articles" : "videos"),
      cta: "Ajouter un produit",
    },
    {
      t: "Recevoir mes paiements",
      d: "Connexion de votre compte bancaire via Stripe.",
      ok: false,
      bientot: true,
    },
  ];

  const faites = etapes.filter((e) => e.ok).length;
  const total = etapes.filter((e) => !e.bientot).length;
  if (faites >= total) return null; // Parcours terminé : on le masque

  return (
    <section className="carte p-6 md:p-8 mb-10 border-yellow-400">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <p className="surtitre mb-1">Ouverture de votre boutique</p>
          <h2 className="font-serif text-2xl text-stone-900">
            {faites} étape{faites > 1 ? "s" : ""} sur {total} terminée{faites > 1 ? "s" : ""}
          </h2>
        </div>
      </div>
      <div className="h-1.5 bg-stone-200 rounded-full mb-6 overflow-hidden">
        <div className="h-full bg-yellow-400 transition-all" style={{ width: `${(faites / total) * 100}%` }} />
      </div>
      <ol className="space-y-3">
        {etapes.map((e, i) => (
          <li key={e.t} className="flex items-start gap-4 p-3 rounded-xl hover:bg-stone-50">
            <span
              className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold ${
                e.ok ? "bg-yellow-400 text-black" : "border border-stone-400 text-stone-600"
              }`}
            >
              {e.ok ? "✓" : i + 1}
            </span>
            <div className="flex-grow">
              <p className={e.ok ? "text-stone-500 line-through" : "text-stone-900"}>{e.t}</p>
              {!e.ok && <p className="text-sm text-stone-500">{e.d}</p>}
            </div>
            {!e.ok && e.bientot && <span className="text-xs text-stone-500 border border-stone-300 rounded-full px-3 py-1">Bientôt</span>}
            {!e.ok && e.action && (
              <button type="button" onClick={e.action} className="btn-discret whitespace-nowrap">{e.cta}</button>
            )}
            {!e.ok && e.href && (
              <Link href={e.href} className="btn-discret whitespace-nowrap">{e.cta}</Link>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

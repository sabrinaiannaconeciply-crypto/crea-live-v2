import Link from "next/link";
import AjoutPanier from "./AjoutPanier";
import { formatPrix } from "../../lib/format";

type Props = {
  article: any;
  nomBoutique?: string;
};

/** Carte d'un article de la boutique classique (table articles). */
export default function CarteArticle({ article: p, nomBoutique }: Props) {
  return (
    <div className="carte carte-survol overflow-hidden flex flex-col">
      {p.image_url ? (
        <img src={p.image_url} alt={p.title} className="w-full aspect-square object-cover rounded-none" />
      ) : (
        <div className="w-full aspect-square bg-stone-900 flex items-center justify-center text-stone-600">
          Sans photo
        </div>
      )}
      <div className="p-6 flex flex-col flex-grow">
        {nomBoutique && p.seller_id && (
          <Link
            href={`/createur/${p.seller_id}`}
            className="surtitre hover:text-amber-400 transition mb-2"
          >
            {nomBoutique}
          </Link>
        )}
        <h3 className="font-serif text-2xl text-white leading-tight">{p.title}</h3>
        {p.description && (
          <p className="text-sm text-stone-400 mt-2 line-clamp-3">{p.description}</p>
        )}
        <p className="text-amber-500 font-semibold text-xl mt-3">{formatPrix(p.price_cents)}</p>
        <p className="text-xs text-stone-500 mt-1">
          {p.categorie ? `${p.categorie} · ` : ""}
          {typeof p.stock === "number" ? (p.stock > 0 ? `${p.stock} en stock` : "Épuisé") : ""}
        </p>
        <div className="mt-auto pt-5">
          <AjoutPanier source="boutique" produit={p} />
        </div>
      </div>
    </div>
  );
}

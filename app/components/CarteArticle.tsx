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
    <div id={`article-${p.id}`} className="carte carte-survol overflow-hidden flex flex-col scroll-mt-24">
      {p.image_url ? (
        <img src={p.image_url} alt={p.title} className="w-full aspect-square object-cover rounded-none" />
      ) : (
        <div className="w-full aspect-square bg-stone-100 flex items-center justify-center text-stone-600">
          Sans photo
        </div>
      )}
      <div className="p-6 flex flex-col flex-grow">
        {nomBoutique && p.seller_id && (
          <Link
            href={`/createur/${p.seller_id}`}
            className="surtitre hover:text-orange-600 transition mb-2"
          >
            {nomBoutique}
          </Link>
        )}
        <h3 className="font-bold text-lg text-stone-900 leading-tight">{p.title}</h3>
        {p.description && (
          <p className="text-sm text-stone-600 mt-2 line-clamp-3">{p.description}</p>
        )}
        <p className="text-black font-bold text-xl mt-3">{formatPrix(p.price_cents)}</p>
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

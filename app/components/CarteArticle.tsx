import Link from "next/link";
import AjoutPanier from "./AjoutPanier";
import BoutonSignaler from "./BoutonSignaler";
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
        <div className="w-full aspect-square bg-white/5 flex items-center justify-center text-stone-400">
          Sans photo
        </div>
      )}
      <div className="p-3.5 md:p-4 flex flex-col flex-grow">
        {nomBoutique && p.seller_id && (
          <Link
            href={`/createur/${p.seller_id}`}
            className="surtitre text-[10px] hover:text-white transition mb-1 truncate"
          >
            {nomBoutique}
          </Link>
        )}
        <h3 className="font-bold text-sm md:text-base text-white leading-tight">{p.title}</h3>
        {p.description && (
          <p className="text-xs text-stone-400 mt-1.5 line-clamp-2">{p.description}</p>
        )}
        <p className="text-white font-bold text-base md:text-lg mt-2">{formatPrix(p.price_cents)}</p>
        <p className="text-xs text-stone-500 mt-1">
          {p.categorie ? `${p.categorie} · ` : ""}
          {typeof p.stock === "number" ? (p.stock > 0 ? `${p.stock} en stock` : "Épuisé") : ""}
        </p>
        {p.supplement_port_cents > 0 && (
          <p className="text-[11px] text-stone-500 mt-0.5">Objet lourd : port + {formatPrix(p.supplement_port_cents)}</p>
        )}
        <div className="mt-auto pt-3">
          <AjoutPanier source="boutique" produit={p} compact />
          <div className="text-right mt-1.5">
            <BoutonSignaler cibleType="article" cibleId={String(p.id)} className="text-[11px] text-stone-600 hover:text-red-400" />
          </div>
        </div>
      </div>
    </div>
  );
}

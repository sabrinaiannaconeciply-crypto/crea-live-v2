import Link from "next/link";
import AjoutPanier from "./AjoutPanier";
import { formatPrix } from "../../lib/format";

type Props = {
  produit: any;
  nomBoutique?: string;
};

/** Vidéo shoppable : le lecteur + le produit présenté (table live_stock). */
export default function CarteVideo({ produit: p, nomBoutique }: Props) {
  return (
    <div className="carte overflow-hidden flex flex-col">
      {p.video_url ? (
        <div className="bg-black aspect-[9/12] sm:aspect-video">
          <video
            src={p.video_url}
            controls
            playsInline
            preload="metadata"
            poster={p.image_url || undefined}
            className="w-full h-full object-contain"
          />
        </div>
      ) : null}

      <div className="p-6 flex-grow flex flex-col">
        <div className="flex gap-5 items-start">
          {p.image_url ? (
            <img
              src={p.image_url}
              alt={p.title}
              className="w-20 h-20 object-cover rounded-xl border border-stone-800 flex-shrink-0"
            />
          ) : (
            <div className="w-20 h-20 bg-stone-900 rounded-xl flex items-center justify-center text-xs text-stone-600 flex-shrink-0">
              Sans photo
            </div>
          )}
          <div className="min-w-0">
            {nomBoutique && p.seller_id && (
              <Link
                href={`/createur/${p.seller_id}`}
                className="surtitre hover:text-amber-400 transition"
              >
                {nomBoutique}
              </Link>
            )}
            <h3 className="font-serif text-2xl text-white leading-tight mt-1">{p.title}</h3>
            <p className="text-amber-500 font-semibold text-lg mt-1">{formatPrix(p.price_cents)}</p>
            <p className="text-xs text-stone-500 mt-1">
              {p.categorie ? `${p.categorie} · ` : ""}
              {typeof p.stock === "number" ? (p.stock > 0 ? `${p.stock} en stock` : "Épuisé") : ""}
            </p>
          </div>
        </div>
        <div className="mt-6">
          <AjoutPanier source="video" produit={p} />
        </div>
      </div>
    </div>
  );
}

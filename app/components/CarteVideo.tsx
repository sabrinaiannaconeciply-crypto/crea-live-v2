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
        <div className="bg-black aspect-[4/5] relative">
          <span className="absolute top-2 left-2 z-10 text-[11px] font-bold bg-black/70 text-white rounded-full px-2.5 py-1 pointer-events-none">
            🎥 Filmé par le créateur
          </span>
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

      <div className="p-4 flex-grow flex flex-col">
        <div className="flex gap-3 items-start">
          {p.image_url ? (
            <img
              src={p.image_url}
              alt={p.title}
              className="w-12 h-12 object-cover rounded-lg border border-white/10 flex-shrink-0"
            />
          ) : (
            <div className="w-12 h-12 bg-white/5 rounded-lg flex items-center justify-center text-[9px] text-stone-400 flex-shrink-0">
              Sans photo
            </div>
          )}
          <div className="min-w-0">
            {nomBoutique && p.seller_id && (
              <Link
                href={`/createur/${p.seller_id}`}
                className="surtitre text-[10px] hover:text-white transition"
              >
                {nomBoutique}
              </Link>
            )}
            <h3 className="font-bold text-base text-white leading-tight mt-0.5 truncate">{p.title}</h3>
            <p className="text-white font-bold text-base">{formatPrix(p.price_cents)}</p>
            <p className="text-xs text-stone-500 mt-1">
              {p.categorie ? `${p.categorie} · ` : ""}
              {typeof p.stock === "number" ? (p.stock > 0 ? `${p.stock} en stock` : "Épuisé") : ""}
            </p>
          </div>
        </div>
        <div className="mt-4">
          <AjoutPanier source="video" produit={p} compact />
        </div>
      </div>
    </div>
  );
}

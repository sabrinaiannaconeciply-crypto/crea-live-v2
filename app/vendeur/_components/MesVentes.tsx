"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../../lib/supabase";
import { formatPrix, formatDate } from "../../../lib/format";

/** Les ventes du créateur (table order_items, remplie par le webhook Stripe). */
export default function MesVentes({ userId }: { userId: string }) {
  const [ventes, setVentes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [indispo, setIndispo] = useState(false);

  useEffect(() => {
    const charger = async () => {
      const { data, error } = await supabase
        .from("order_items")
        .select("*")
        .eq("seller_id", userId)
        .order("created_at", { ascending: false });
      if (error) setIndispo(true);
      setVentes(data || []);
      setLoading(false);
    };
    charger();
  }, [userId]);

  const total = ventes.reduce((t, v) => t + (v.unit_price_cents || 0) * (v.quantity || 1), 0);

  if (loading) return <p className="text-stone-500">Chargement…</p>;

  return (
    <div>
      <div className="grid sm:grid-cols-3 gap-5 mb-8">
        <div className="carte p-6">
          <p className="text-sm text-stone-500">Chiffre d’affaires</p>
          <p className="font-serif text-3xl text-black mt-1">{formatPrix(total)}</p>
        </div>
        <div className="carte p-6">
          <p className="text-sm text-stone-500">Articles vendus</p>
          <p className="font-serif text-3xl text-stone-900 mt-1">
            {ventes.reduce((t, v) => t + (v.quantity || 1), 0)}
          </p>
        </div>
        <div className="carte p-6">
          <p className="text-sm text-stone-500">Commandes</p>
          <p className="font-serif text-3xl text-stone-900 mt-1">
            {new Set(ventes.map((v) => v.order_id)).size}
          </p>
        </div>
      </div>

      {indispo || ventes.length === 0 ? (
        <div className="carte p-12 text-center text-stone-600">
          {indispo
            ? "Le suivi des ventes s’activera avec le paiement en ligne."
            : "Aucune vente pour le moment. Partagez votre page créateur pour vous faire connaître !"}
        </div>
      ) : (
        <ul className="carte divide-y divide-stone-200">
          {ventes.map((v) => (
            <li key={v.id} className="p-5 flex flex-wrap gap-4 justify-between">
              <div className="min-w-0">
                <p className="text-stone-900">
                  {v.title} <span className="text-stone-500">× {v.quantity}</span>
                </p>
                <p className="text-xs text-stone-500 mt-1">
                  {formatDate(v.created_at)}
                  {v.shipping_name ? ` · À expédier à ${v.shipping_name}` : ""}
                  {v.shipping_address?.city ? `, ${v.shipping_address.postal_code || ""} ${v.shipping_address.city}` : ""}
                </p>
                {v.buyer_email && <p className="text-xs text-stone-500">{v.buyer_email}</p>}
              </div>
              <p className="text-black font-bold">
                {formatPrix((v.unit_price_cents || 0) * (v.quantity || 1))}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

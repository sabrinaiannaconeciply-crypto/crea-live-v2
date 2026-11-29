// Frais de port : chaque créateur fixe les siens dans « Ma vitrine ».
// S'il n'a rien indiqué, on utilise ces tarifs indicatifs (bpost en ligne, 2026, colis 0-2 kg).
export const FRAIS_DEFAUT = {
  point: 540, // Point poste / point colis
  domicile: 710, // Livraison à domicile
};

export type ModeLivraison = "point" | "domicile" | "retrait";

export const LIBELLES_LIVRAISON: Record<ModeLivraison, string> = {
  point: "Point poste / point colis",
  domicile: "Livraison à domicile",
  retrait: "Retrait sur place (gratuit)",
};

export type InfosLivraison = {
  point: number;
  domicile: number;
  retrait: boolean;
  adresseBoutique: string | null;
};

/** Lit les réglages de livraison d'une boutique (table shops), avec les valeurs par défaut. */
export function infosLivraison(shop: any): InfosLivraison {
  const n = (v: any, d: number) => (Number.isInteger(v) && v >= 0 ? v : d);
  return {
    point: n(shop?.frais_point_cents, FRAIS_DEFAUT.point),
    domicile: n(shop?.frais_domicile_cents, FRAIS_DEFAUT.domicile),
    retrait: !!shop?.retrait_sur_place && !!shop?.adresse_boutique,
    adresseBoutique: shop?.adresse_boutique || null,
  };
}

export function prixLivraison(infos: InfosLivraison, mode: ModeLivraison): number {
  return mode === "retrait" ? 0 : mode === "domicile" ? infos.domicile : infos.point;
}

/** Date limite d'expédition : 5 jours ouvrables après la commande. */
export function dateLimiteExpedition(depuis: string | Date): Date {
  const d = new Date(depuis);
  let restants = 5;
  while (restants > 0) {
    d.setDate(d.getDate() + 1);
    const j = d.getDay();
    if (j !== 0 && j !== 6) restants--;
  }
  return d;
}

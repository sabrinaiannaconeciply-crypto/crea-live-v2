// Panier stocké dans le navigateur (localStorage) — aucun serveur nécessaire.

export type SourceProduit = "boutique" | "video";

export type ArticlePanier = {
  id: string;
  source: SourceProduit; // "boutique" = table articles, "video" = table live_stock
  title: string;
  price_cents: number;
  image_url: string;
  variante: string; // "" si pas de variante
  quantite: number;
  seller_id?: string | null;
  stock_max?: number | null;
  supplement_port?: number | null; // objet lourd : ajouté aux frais de port
};

const CLE = "panier_avenue";

const memeLigne = (a: ArticlePanier, id: string, source: SourceProduit, variante: string) =>
  a.id === id && a.source === source && a.variante === variante;

export const getPanier = (): ArticlePanier[] => {
  if (typeof window === "undefined") return [];
  try {
    const brut = JSON.parse(localStorage.getItem(CLE) || "[]");
    if (!Array.isArray(brut)) return [];
    return brut.map((a: any) => ({
      ...a,
      id: String(a.id),
      source: a.source === "video" ? "video" : "boutique",
      variante: a.variante || "",
      quantite: Math.max(1, Number(a.quantite) || 1),
    }));
  } catch {
    return [];
  }
};

const savePanier = (panier: ArticlePanier[]) => {
  localStorage.setItem(CLE, JSON.stringify(panier));
  // Met à jour le compteur du panier partout sur la page
  window.dispatchEvent(new Event("panierUpdate"));
};

/** Ajoute un article. Renvoie false si le stock maximum est déjà atteint. */
export const ajouterAuPanier = (
  article: Omit<ArticlePanier, "quantite"> & { quantite?: number }
): boolean => {
  const panier = getPanier();
  const variante = article.variante || "";
  const ajout = Math.max(1, article.quantite || 1);
  const max = typeof article.stock_max === "number" ? article.stock_max : null;
  const existant = panier.find((p) => memeLigne(p, String(article.id), article.source, variante));

  if (existant) {
    if (max !== null && existant.quantite + ajout > max) return false;
    existant.quantite += ajout;
    existant.stock_max = max;
  } else {
    if (max !== null && ajout > max) return false;
    panier.push({ ...article, id: String(article.id), variante, quantite: ajout });
  }
  savePanier(panier);
  return true;
};

export const changerQuantite = (
  id: string,
  source: SourceProduit,
  variante: string,
  quantite: number
) => {
  const panier = getPanier();
  const ligne = panier.find((p) => memeLigne(p, id, source, variante));
  if (!ligne) return;
  if (quantite <= 0) return retirerDuPanier(id, variante, source);
  const max = typeof ligne.stock_max === "number" ? ligne.stock_max : 99;
  ligne.quantite = Math.min(quantite, max, 99);
  savePanier(panier);
};

export const retirerDuPanier = (id: string, variante: string, source?: SourceProduit) => {
  const panier = getPanier().filter(
    (p) => !(p.id === id && p.variante === variante && (!source || p.source === source))
  );
  savePanier(panier);
};

export const viderPanier = () => savePanier([]);

export const compterArticles = (): number =>
  getPanier().reduce((total, item) => total + item.quantite, 0);

export const totalPanier = (): number =>
  getPanier().reduce((total, item) => total + item.price_cents * item.quantite, 0);

/** Retire du panier tous les articles d'un créateur (après paiement chez lui). */
export const retirerVendeur = (sellerId: string) => {
  savePanier(getPanier().filter((a) => (a.seller_id || "") !== sellerId));
};

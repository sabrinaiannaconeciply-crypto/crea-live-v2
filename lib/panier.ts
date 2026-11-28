export type ArticlePanier = {
  id: string;
  title: string;
  price_cents: number;
  image_url: string;
  variante: string;
  quantite: number;
};

// Récupérer le panier depuis le navigateur
export const getPanier = (): ArticlePanier[] => {
  if (typeof window === "undefined") return [];
  const panier = localStorage.getItem("panier_avenue");
  return panier ? JSON.parse(panier) : [];
};

// Sauvegarder le panier
const savePanier = (panier: ArticlePanier[]) => {
  localStorage.setItem("panier_avenue", JSON.stringify(panier));
  // Déclencher un événement pour mettre à jour le compteur partout
  window.dispatchEvent(new Event("panierUpdate"));
};

// Ajouter un article
export const ajouterAuPanier = (article: ArticlePanier) => {
  const panier = getPanier();
  const existant = panier.find(
    (p) => p.id === article.id && p.variante === article.variante
  );

  if (existant) {
    existant.quantite += 1;
  } else {
    panier.push({ ...article, quantite: 1 });
  }
  savePanier(panier);
};

// Supprimer un article
export const retirerDuPanier = (id: string, variante: string) => {
  const panier = getPanier().filter(
    (p) => !(p.id === id && p.variante === variante)
  );
  savePanier(panier);
};

// Vider le panier
export const viderPanier = () => {
  savePanier([]);
};

// Compter le nombre total d'articles
export const compterArticles = (): number => {
  return getPanier().reduce((total, item) => total + item.quantite, 0);
};

// Transporteurs proposés aux créateurs pour créer leur étiquette eux-mêmes.
// Chaque créateur choisit celui qu'il préfère (et vérifie le prix selon le poids de son colis).
export const TRANSPORTEURS = [
  { id: "bpost", nom: "bpost", url: "https://parcel.bpost.be" },
  { id: "mondialrelay", nom: "Mondial Relay", url: "https://www.mondialrelay.be/fr-be/" },
  { id: "postnl", nom: "PostNL", url: "https://www.postnl.be/fr/" },
  { id: "dpd", nom: "DPD", url: "https://www.dpd.com/be/fr/" },
  { id: "gls", nom: "GLS", url: "https://gls-group.com/BE/fr/" },
  { id: "autre", nom: "Autre", url: "" },
];

export const nomTransporteur = (id: string | null | undefined) =>
  TRANSPORTEURS.find((t) => t.id === id)?.nom || id || "";

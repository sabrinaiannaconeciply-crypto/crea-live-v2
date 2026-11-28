export const formatPrix = (cents: number | null | undefined): string =>
  new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR" }).format(
    (Number(cents) || 0) / 100
  );

export const formatDate = (iso: string | null | undefined): string =>
  iso
    ? new Date(iso).toLocaleDateString("fr-BE", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

/** Convertit "12,50" ou "12.5" en centimes (1250). Renvoie null si invalide. */
export const prixEnCentimes = (saisie: string): number | null => {
  const n = parseFloat(saisie.replace(",", "."));
  if (isNaN(n) || n <= 0) return null;
  return Math.round(n * 100);
};

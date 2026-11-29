"use client";

import { useState } from "react";

/** Partage le lien d'une page (menu de partage du téléphone, sinon copie du lien). */
export default function BoutonPartager({
  url,
  titre,
  libelle = "Partager",
  className = "",
}: {
  url?: string;
  titre?: string;
  libelle?: string;
  className?: string;
}) {
  const [copie, setCopie] = useState(false);

  const partager = async () => {
    const lien = url || window.location.href;
    const nav: any = navigator;
    if (nav.share) {
      try {
        await nav.share({ title: titre || document.title, url: lien });
        return;
      } catch {
        // partage annulé : on copie le lien à la place
      }
    }
    try {
      await navigator.clipboard.writeText(lien);
      setCopie(true);
      setTimeout(() => setCopie(false), 2000);
    } catch {
      window.prompt("Copie ce lien :", lien);
    }
  };

  return (
    <button type="button" onClick={partager} className={`btn-discret bg-black/70 ${className}`}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="18" cy="5" r="2.5" />
        <circle cx="6" cy="12" r="2.5" />
        <circle cx="18" cy="19" r="2.5" />
        <path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4" />
      </svg>
      {copie ? "Lien copié ✓" : libelle}
    </button>
  );
}

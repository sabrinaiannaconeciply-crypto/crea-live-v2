"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import PanierBouton from "./PanierBouton";
import { useCompte } from "../../lib/compte";

const LIENS = [
  { href: "/", label: "Accueil" },
  { href: "/boutique", label: "Boutique" },
  { href: "/live", label: "Vidéos" },
];

export function Logo({ taille = "text-2xl" }: { taille?: string }) {
  return (
    <span className={`font-serif ${taille} leading-none text-white -rotate-2 inline-block whitespace-nowrap`}>
      Avenue <span className="text-yellow-400">des</span> Créateurs
    </span>
  );
}

export default function Header() {
  const pathname = usePathname() || "/";
  const [ouvert, setOuvert] = useState(false);
  const { user, profil } = useCompte();

  useEffect(() => setOuvert(false), [pathname]);

  const estActif = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const classeLien = (href: string) =>
    `uppercase tracking-wide font-semibold transition ${
      estActif(href)
        ? "text-yellow-400 underline decoration-2 underline-offset-8"
        : "text-white/80 hover:text-yellow-400"
    }`;

  const lienCompte = !user
    ? null
    : profil?.role === "vendeur"
    ? { href: "/vendeur", label: "Espace créateur" }
    : { href: "/profil", label: "Mon compte" };

  const liensCompte = lienCompte ? (
    <Link href={lienCompte.href} className={classeLien(lienCompte.href)}>
      {lienCompte.label}
    </Link>
  ) : (
    <>
      <Link href="/inscription?role=vendeur" className={classeLien("/inscription")}>
        Devenir créateur
      </Link>
      <Link href="/connexion" className={classeLien("/connexion")}>
        Connexion
      </Link>
    </>
  );

  return (
    <header className="bg-black sticky top-0 z-30 border-b-4 border-yellow-400">
      <div className="conteneur py-3.5 flex items-center justify-between gap-4">
        <Link href="/" aria-label="Accueil">
          <Logo taille="text-xl md:text-2xl" />
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-xs">
          {LIENS.map((l) => (
            <Link key={l.href} href={l.href} className={classeLien(l.href)}>
              {l.label}
            </Link>
          ))}
          {liensCompte}
          <PanierBouton />
        </nav>

        <div className="flex md:hidden items-center gap-2">
          <PanierBouton />
          <button
            type="button"
            onClick={() => setOuvert(!ouvert)}
            aria-expanded={ouvert}
            aria-label="Menu"
            className="p-2 text-white hover:text-yellow-400"
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {ouvert ? (
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {ouvert && (
        <nav className="md:hidden border-t border-white/10 bg-black">
          <div className="conteneur py-5 flex flex-col gap-5 text-sm">
            {LIENS.map((l) => (
              <Link key={l.href} href={l.href} className={classeLien(l.href)}>
                {l.label}
              </Link>
            ))}
            {liensCompte}
          </div>
        </nav>
      )}
    </header>
  );
}

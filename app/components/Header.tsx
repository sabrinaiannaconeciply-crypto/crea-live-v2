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

export default function Header() {
  const pathname = usePathname() || "/";
  const [ouvert, setOuvert] = useState(false);
  const { user, profil } = useCompte();

  useEffect(() => setOuvert(false), [pathname]);

  const estActif = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const classeLien = (href: string) =>
    estActif(href)
      ? "text-amber-500"
      : "text-stone-300 hover:text-amber-400 transition";

  const lienCompte = !user
    ? null
    : profil?.role === "vendeur"
    ? { href: "/vendeur", label: "Espace créateur" }
    : { href: "/profil", label: "Mon compte" };

  return (
    <header className="bg-black/90 backdrop-blur border-b border-stone-800 sticky top-0 z-30">
      <div className="conteneur py-4 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="font-serif text-lg md:text-xl font-semibold tracking-[0.2em] text-amber-500 uppercase whitespace-nowrap"
        >
          Avenue des Créateurs
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium tracking-wide">
          {LIENS.map((l) => (
            <Link key={l.href} href={l.href} className={classeLien(l.href)}>
              {l.label}
            </Link>
          ))}
          {lienCompte ? (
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
          )}
          <PanierBouton />
        </nav>

        <div className="flex md:hidden items-center gap-3">
          <PanierBouton />
          <button
            type="button"
            onClick={() => setOuvert(!ouvert)}
            aria-expanded={ouvert}
            aria-label="Menu"
            className="p-2 text-stone-300 hover:text-amber-500"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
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
        <nav className="md:hidden border-t border-stone-800 bg-black">
          <div className="conteneur py-4 flex flex-col gap-4 text-base">
            {LIENS.map((l) => (
              <Link key={l.href} href={l.href} className={classeLien(l.href)}>
                {l.label}
              </Link>
            ))}
            {lienCompte ? (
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
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

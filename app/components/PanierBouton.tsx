"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { compterArticles } from "../../lib/panier";

export default function PanierBouton() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const updateCount = () => setCount(compterArticles());
    updateCount();
    window.addEventListener("panierUpdate", updateCount);
    window.addEventListener("storage", updateCount);
    return () => {
      window.removeEventListener("panierUpdate", updateCount);
      window.removeEventListener("storage", updateCount);
    };
  }, []);

  return (
    <Link
      href="/panier"
      aria-label={`Panier, ${count} article${count > 1 ? "s" : ""}`}
      className="relative inline-flex items-center gap-2 bg-yellow-400 text-black font-bold uppercase text-xs tracking-wide px-4 py-2.5 rounded-md hover:bg-yellow-300 transition"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="9" cy="20" r="1.4" />
        <circle cx="18" cy="20" r="1.4" />
        <path d="M2 3h3l2.5 12h11.5l2-8H6.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="hidden sm:inline">Panier</span>
      {count > 0 && (
        <span className="min-w-[1.3rem] h-[1.3rem] px-1 rounded-full bg-black text-white text-[11px] font-bold flex items-center justify-center">
          {count}
        </span>
      )}
    </Link>
  );
}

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
      className="relative inline-flex items-center gap-2 border border-stone-700 text-stone-200 px-4 py-2 rounded-full text-sm hover:border-amber-500 hover:text-amber-500 transition"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M6 7h12l-1 13H7L6 7Z" strokeLinejoin="round" />
        <path d="M9 7V6a3 3 0 0 1 6 0v1" strokeLinecap="round" />
      </svg>
      <span>Panier</span>
      {count > 0 && (
        <span className="min-w-[1.4rem] h-[1.4rem] px-1 rounded-full bg-amber-500 text-black text-xs font-bold flex items-center justify-center">
          {count}
        </span>
      )}
    </Link>
  );
}

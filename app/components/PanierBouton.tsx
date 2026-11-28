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
    <Link href="/panier" className="bg-amber-500 text-black px-4 py-2 rounded-full font-bold hover:bg-amber-400 transition">
      Panier ({count})
    </Link>
  );
}

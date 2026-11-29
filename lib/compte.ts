"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "./supabase";

export type Role = "client" | "vendeur";

export type Profil = {
  id: string;
  role: Role;
  full_name: string | null;
  phone: string | null;
  birth_date: string | null;
  address: string | null;
  postal_code: string | null;
  city: string | null;
  seller_status: string | null;
  vat_number: string | null;
};

export type Boutique = {
  id: string;
  name: string;
  bio: string | null;
  logo_url: string | null;
  city: string | null;
  instagram: string | null;
  website: string | null;
  categorie: string | null;
  cover_url?: string | null;
  created_at?: string | null;
};

/** Lit le profil privé ; le crée s'il n'existe pas encore (anciens comptes). */
export async function chargerProfil(user: User): Promise<Profil | null> {
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (data) return data as Profil;

  const roleMeta = user.user_metadata?.role === "vendeur" ? "vendeur" : "client";
  const { data: cree } = await supabase
    .from("profiles")
    .upsert(
      { id: user.id, role: roleMeta, full_name: user.user_metadata?.full_name || null },
      { onConflict: "id" }
    )
    .select("*")
    .maybeSingle();
  return (cree as Profil) || null;
}

export async function chargerBoutique(id: string): Promise<Boutique | null> {
  const { data } = await supabase.from("shops").select("*").eq("id", id).maybeSingle();
  return (data as Boutique) || null;
}

/** Renvoie { id_vendeur: nom_boutique } pour afficher « par … » sur les produits. */
export async function chargerNomsBoutiques(
  ids: (string | null | undefined)[]
): Promise<Record<string, string>> {
  const uniques = Array.from(new Set(ids.filter((x): x is string => !!x)));
  if (uniques.length === 0) return {};
  const { data } = await supabase.from("shops").select("id,name").in("id", uniques);
  const res: Record<string, string> = {};
  (data || []).forEach((s: any) => (res[String(s.id)] = s.name));
  return res;
}

/** Hook : utilisateur connecté + son profil, mis à jour à la connexion/déconnexion. */
export function useCompte() {
  const [user, setUser] = useState<User | null>(null);
  const [profil, setProfil] = useState<Profil | null>(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    let actif = true;

    const maj = async (u: User | null) => {
      if (!actif) return;
      setUser(u);
      setProfil(u ? await chargerProfil(u) : null);
      if (actif) setChargement(false);
    };

    supabase.auth.getSession().then(({ data }) => maj(data.session?.user ?? null));
    const { data: abo } = supabase.auth.onAuthStateChange((_e, session) => {
      maj(session?.user ?? null);
    });
    const rafraichir = () => supabase.auth.getUser().then(({ data }) => maj(data.user));
    window.addEventListener("profilUpdate", rafraichir);

    return () => {
      actif = false;
      abo.subscription.unsubscribe();
      window.removeEventListener("profilUpdate", rafraichir);
    };
  }, []);

  return { user, profil, chargement };
}

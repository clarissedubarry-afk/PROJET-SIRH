// Le compte connecté et ses droits, lus dans la base de données.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AUCUN_DROIT, type Droits } from "./droits";

/** Utilisateur connecté (null si personne). */
export function useUtilisateur() {
  const [utilisateur, setUtilisateur] = useState<User | null>(null);
  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => setUtilisateur(data.user));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setUtilisateur(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  return utilisateur;
}

async function chargerDroits(): Promise<Droits> {
  const { data: auth } = await supabase.auth.getUser();
  const id = auth.user?.id;
  if (!id) return AUCUN_DROIT;
  const [role, espaces, compte] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", id).maybeSingle(),
    supabase.from("espaces_utilisateurs").select("espace").eq("user_id", id),
    supabase.from("profiles").select("id_collaborateur, desactive_le").eq("id", id).maybeSingle(),
  ]);
  if (role.error) throw role.error;
  if (espaces.error) throw espaces.error;
  if (compte.error) throw compte.error;
  // Compte bloqué (collaborateur archivé) : aucun droit, la base refuse aussi toute lecture.
  if (compte.data?.desactive_le) return AUCUN_DROIT;
  return {
    profil: role.data?.role ?? null,
    espaces: (espaces.data ?? []).map((e) => e.espace),
    idCollaborateur: compte.data?.id_collaborateur ?? null,
  };
}

/** Droits du compte connecté. */
export function useDroits() {
  const requete = useQuery({ queryKey: ["mes-droits"], queryFn: chargerDroits });
  return { droits: requete.data ?? AUCUN_DROIT, charge: requete.isSuccess, erreur: requete.error };
}

/** Déconnexion propre : on vide la mémoire de l'application puis on revient à l'écran de connexion. */
export function useDeconnexion() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };
}

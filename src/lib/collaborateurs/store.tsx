// Seul point d'accès aux données des collaborateurs.
// Étape 2 : les données viennent de la base partagée (Lovable Cloud), commune à GTA, Paie et Recrutement.
// Ce que chaque compte peut lire est décidé par la base elle-même (règles d'accès).
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { depuisBase, lireAncienStockage, servicesDe, versImport, type DonneesNavigateur } from "./conversion";
import type { EspaceMetier } from "@/lib/acces/droits";
import type { Collaborateur, ProfilAcces } from "./types";

const CLE_ANCIEN_STOCKAGE = "sirh.collaborateurs.v1";


/** Vérification en base du compte actif avant de préparer un export réel. */
export async function verifierDroitExport() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error("Connectez-vous pour exporter.");
  const [role, actif] = await Promise.all([
    supabase.rpc("has_role", { _user_id: data.user.id, _role: "RH_ADMIN" }),
    supabase.rpc("compte_actif", { _user_id: data.user.id }),
  ]);
  if (role.error || actif.error || !role.data || !actif.data) throw new Error("L’export est réservé aux administrateurs RH actifs.");
}

// Règle commune à tous les modules (GTA, Paie, Recrutement…) :
// les listes de travail ne montrent que les collaborateurs actifs ;
// les historiques peuvent demander aussi les archivés (inclureArchives).
async function chargerCollaborateurs(inclureArchives: boolean) {
  let requeteFiches = supabase.from("collaborateurs").select("*").order("id_collaborateur");
  if (!inclureArchives) requeteFiches = requeteFiches.is("archive_le", null);
  const [fiches, salaires] = await Promise.all([
    requeteFiches,
    supabase.from("remunerations").select("id_collaborateur, salaire_brut_mensuel"),
  ]);
  if (fiches.error) throw fiches.error;
  if (salaires.error) throw salaires.error;
  const salaireParId = new Map(salaires.data.map((s) => [s.id_collaborateur, Number(s.salaire_brut_mensuel)]));
  const derniereMaj = fiches.data.reduce<string | null>((max, f) => (!max || f.modifie_le > max ? f.modifie_le : max), null);
  return {
    collaborateurs: fiches.data.map((f) => depuisBase(f, salaireParId.get(f.id_collaborateur) ?? null)),
    derniereMaj,
  };
}

/** Collaborateurs visibles par le compte connecté (actifs seulement, sauf inclureArchives). */
export function useCollaborateurs({ inclureArchives = false }: { inclureArchives?: boolean } = {}) {
  const requete = useQuery({
    queryKey: ["collaborateurs", { inclureArchives }],
    queryFn: () => chargerCollaborateurs(inclureArchives),
  });
  const collaborateurs = useMemo(() => requete.data?.collaborateurs ?? [], [requete.data]);
  const index = useMemo(() => new Map(collaborateurs.map((c) => [c.id, c])), [collaborateurs]);
  return {
    collaborateurs,
    charge: requete.isSuccess,
    erreur: requete.error,
    derniereMaj: requete.data?.derniereMaj ?? null,
    parId: (id: string | null) => (id ? index.get(id) : undefined),
  };
}

export interface BilanImport {
  crees: number;
  mis_a_jour: number;
  identiques: number;
  ignores: number;
  total_base: number;
}

/**
 * Enregistre des collaborateurs dans la base, en une seule fois (tout ou rien).
 * creerSeulement = true : n'ajoute que les fiches absentes de la base (transfert depuis le navigateur).
 */
export function useImporterCollaborateurs() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ liste, creerSeulement = false }: { liste: Collaborateur[]; creerSeulement?: boolean }) => {
      const { data, error } = await supabase.rpc("importer_collaborateurs", {
        _lignes: liste.map(versImport),
        _services: servicesDe(liste),
        _creer_seulement: creerSeulement,
      });
      if (error) throw new Error(traduireErreur(error.message));
      return data as unknown as BilanImport;
    },
    // Qu'il réussisse ou échoue, on relit la base pour afficher l'état réel.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["collaborateurs"] }),
  });
}

function traduireErreur(message: string) {
  if (message.includes("collaborateurs_email_key")) return "Une adresse e-mail est déjà utilisée par un autre collaborateur dans la base.";
  if (message.includes("id_manager")) return "Un manager indiqué n'existe ni dans le fichier ni dans la base.";
  if (message.includes("administrateur RH")) return "Seul un administrateur RH peut importer des collaborateurs.";
  return `La base a refusé l'import, rien n'a été enregistré. (${message})`;
}

/** Correction d'une fiche par un administrateur RH (la base refuse les autres comptes). */
export function useModifierCollaborateur() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, email, typeContrat, dateFinContrat }: Pick<Collaborateur, "id" | "email" | "typeContrat" | "dateFinContrat">) => {
      const { data, error } = await supabase
        .from("collaborateurs")
        .update({ email: email.trim().toLowerCase(), type_contrat: typeContrat, date_fin_contrat: dateFinContrat, modifie_le: new Date().toISOString() })
        .eq("id_collaborateur", id)
        .select("id_collaborateur");
      if (error) {
        if (error.message.includes("fin_apres_embauche")) throw new Error("La date de fin doit être après la date d'embauche.");
        throw new Error(`La modification n'a pas été enregistrée. (${error.message})`);
      }
      if (!data || data.length === 0) throw new Error("Seul un administrateur RH peut modifier une fiche.");
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["collaborateurs"] }),
  });
}

/**
 * Archive un collaborateur (administrateur RH) : réaffecte son équipe, retire la fiche des listes actives
 * et bloque son compte. Tout est fait en une fois par la base : en cas d'erreur, rien n'est changé.
 */
export function useArchiverCollaborateur() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, nouveauManager }: { id: string; nouveauManager: string | null }) => {
      const { error } = await supabase.rpc("archiver_collaborateur", nouveauManager ? { _id: id, _nouveau_manager: nouveauManager } : { _id: id });
      if (error) {
        if (error.message.includes("REAFFECTATION_REQUISE")) throw new Error("Choisissez d'abord un nouveau manager pour son équipe.");
        if (error.message.includes("DERNIER_ADMIN")) throw new Error("Impossible : cette personne est le dernier administrateur RH actif.");
        if (error.message.includes("administrateur RH")) throw new Error("Seul un administrateur RH peut retirer un collaborateur.");
        throw new Error(`Le retrait n'a pas été enregistré, rien n'a changé. (${error.message})`);
      }
    },
    onSettled: () =>
      Promise.all(["collaborateurs", "compte-relie", "comptes"].map((k) => queryClient.invalidateQueries({ queryKey: [k] }))),
  });
}


/** Compte de connexion relié à une fiche, avec ses droits enregistrés (lecture réservée à l'administrateur RH). */
export interface CompteRelie {
  id: string;
  email: string;
  profil: ProfilAcces | null;
  espaces: EspaceMetier[];
  desactiveLe: string | null;
}

export function useCompteRelie(idCollaborateur: string | null) {
  return useQuery({
    queryKey: ["compte-relie", idCollaborateur],
    enabled: !!idCollaborateur,
    queryFn: async (): Promise<CompteRelie | null> => {
      const compte = await supabase
        .from("profiles")
        .select("id, email, desactive_le")
        .eq("id_collaborateur", idCollaborateur!)
        .maybeSingle();
      if (compte.error) throw compte.error;
      if (!compte.data) return null;
      const [role, espaces] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", compte.data.id).maybeSingle(),
        supabase.from("espaces_utilisateurs").select("espace").eq("user_id", compte.data.id),
      ]);
      if (role.error) throw role.error;
      if (espaces.error) throw espaces.error;
      return {
        id: compte.data.id,
        email: compte.data.email,
        profil: role.data?.role ?? null,
        espaces: espaces.data.map((e) => e.espace),
        desactiveLe: compte.data.desactive_le,
      };
    },
  });
}

/**
 * Réactive un collaborateur archivé (administrateur RH). La base fait tout en une fois :
 * fiche remise en activité, profil et espaces validés appliqués au compte relié, compte débloqué.
 */
export function useReactiverCollaborateur() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, profil, espaces }: { id: string; profil: ProfilAcces | null; espaces: EspaceMetier[] }) => {
      const { data, error } = await supabase.rpc("reactiver_collaborateur", {
        _id: id,
        ...(profil ? { _profil: profil } : {}),
        _espaces: espaces,
      });
      if (error) {
        if (error.message.includes("PROFIL_REQUIS")) throw new Error("Choisissez un profil pour le compte associé.");
        if (error.message.includes("administrateur RH")) throw new Error("Seul un administrateur RH peut réactiver un collaborateur.");
        throw new Error(`La réactivation n'a pas été enregistrée, rien n'a changé. (${error.message})`);
      }
      return data as unknown as { deja_actif: boolean };
    },
    // Listes, compteurs, comptes et droits sont relus depuis la base.
    onSettled: () =>
      Promise.all(
        ["collaborateurs", "compte-relie", "comptes", "mes-droits"].map((k) => queryClient.invalidateQueries({ queryKey: [k] })),
      ),
  });
}

/* ---------- Données de l'étape 1 restées dans ce navigateur ---------- */

export function useDonneesNavigateur() {
  const [donnees, setDonnees] = useState<DonneesNavigateur | null>(null);
  useEffect(() => {
    setDonnees(lireAncienStockage(window.localStorage.getItem(CLE_ANCIEN_STOCKAGE)));
  }, []);
  return {
    donnees,
    effacer: () => {
      window.localStorage.removeItem(CLE_ANCIEN_STOCKAGE);
      setDonnees(null);
    },
  };
}

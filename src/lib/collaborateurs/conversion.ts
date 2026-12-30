// Passage entre la forme « application » d'un collaborateur et la forme « base de données ».
import type { Database } from "@/integrations/supabase/types";
import { libelleService } from "@/lib/config";
import { PROFILS_ACCES, TYPES_CONTRAT, type Collaborateur } from "./types";

type LigneBase = Database["public"]["Tables"]["collaborateurs"]["Row"];

/** Ligne de la base (+ salaire s'il est visible) → collaborateur de l'application. */
export function depuisBase(ligne: LigneBase, salaire: number | null): Collaborateur {
  return {
    id: ligne.id_collaborateur,
    nom: ligne.nom,
    prenom: ligne.prenom,
    email: ligne.email,
    dateNaissance: ligne.date_naissance,
    dateEmbauche: ligne.date_embauche,
    typeContrat: ligne.type_contrat,
    codeService: ligne.code_service,
    intitulePoste: ligne.intitule_poste,
    niveauClassification: ligne.niveau_classification,
    salaireBrutMensuel: salaire === null ? null : Number(salaire),
    tauxTempsTravail: Number(ligne.taux_temps_travail),
    soldeCp: Number(ligne.solde_cp),
    soldeRtt: Number(ligne.solde_rtt),
    idManager: ligne.id_manager,
    profilAcces: ligne.profil_acces,
    niveauFormation: ligne.niveau_formation,
    competencesCles: ligne.competences_cles,
    dateFinContrat: ligne.date_fin_contrat,
    archiveLe: ligne.archive_le,
  };
}

/** Collaborateur de l'application → ligne envoyée à la fonction d'import de la base. */
export function versImport(c: Collaborateur) {
  return {
    id_collaborateur: c.id,
    nom: c.nom,
    prenom: c.prenom,
    email: c.email,
    date_naissance: c.dateNaissance,
    date_embauche: c.dateEmbauche,
    type_contrat: c.typeContrat,
    code_service: c.codeService,
    intitule_poste: c.intitulePoste,
    niveau_classification: c.niveauClassification,
    salaire_brut_mensuel: c.salaireBrutMensuel,
    taux_temps_travail: c.tauxTempsTravail,
    solde_cp: c.soldeCp,
    solde_rtt: c.soldeRtt,
    id_manager: c.idManager,
    profil_acces: c.profilAcces,
    niveau_formation: c.niveauFormation,
    competences_cles: c.competencesCles,
    date_fin_contrat: c.dateFinContrat,
  };
}

/** Services présents dans la liste, avec leur libellé lisible. */
export function servicesDe(liste: Collaborateur[]) {
  return [...new Set(liste.map((c) => c.codeService))].map((code) => ({ code, libelle: libelleService(code) }));
}

/* ---------- Données de l'étape 1 restées dans le navigateur ---------- */

/** Champs ajoutés à l'étape 2 : absents des données enregistrées dans le navigateur à l'étape 1. */
export const CHAMPS_AJOUTES = ["niveau_formation", "competences_cles", "date_fin_contrat"] as const;

export interface DonneesNavigateur {
  collaborateurs: Collaborateur[];
  champsManquants: string[];
  lignesIllisibles: number;
}

/**
 * Relit les collaborateurs enregistrés dans le navigateur à l'étape 1.
 * Les champs absents sont laissés vides et listés dans champsManquants.
 */
export function lireAncienStockage(brut: string | null): DonneesNavigateur | null {
  if (!brut) return null;
  let donnees: unknown;
  try {
    donnees = JSON.parse(brut);
  } catch {
    return null;
  }
  const liste = (donnees as { collaborateurs?: unknown }).collaborateurs;
  if (!Array.isArray(liste) || liste.length === 0) return null;

  const manquants = new Set<string>();
  const collaborateurs: Collaborateur[] = [];
  let lignesIllisibles = 0;

  for (const element of liste as Record<string, unknown>[]) {
    const texte = (cle: string) => (typeof element[cle] === "string" ? (element[cle] as string) : "");
    const nombre = (cle: string) => (typeof element[cle] === "number" ? (element[cle] as number) : null);
    const typeContrat = TYPES_CONTRAT.find((t) => t === element["typeContrat"]);
    const profil = PROFILS_ACCES.find((p) => p === element["profilAcces"]);
    const taux = nombre("tauxTempsTravail");
    if (!texte("id") || !texte("email") || !typeContrat || !profil || taux === null) {
      lignesIllisibles++;
      continue;
    }
    if (!("niveauFormation" in element)) manquants.add("niveau_formation");
    if (!("competencesCles" in element)) manquants.add("competences_cles");
    if (!("dateFinContrat" in element)) manquants.add("date_fin_contrat");

    collaborateurs.push({
      id: texte("id"),
      nom: texte("nom"),
      prenom: texte("prenom"),
      email: texte("email").toLowerCase(),
      dateNaissance: texte("dateNaissance"),
      dateEmbauche: texte("dateEmbauche"),
      typeContrat,
      codeService: texte("codeService"),
      intitulePoste: texte("intitulePoste"),
      niveauClassification: texte("niveauClassification"),
      salaireBrutMensuel: nombre("salaireBrutMensuel"),
      tauxTempsTravail: taux,
      soldeCp: nombre("soldeCp") ?? 0,
      soldeRtt: nombre("soldeRtt") ?? 0,
      idManager: texte("idManager") || null,
      profilAcces: profil,
      niveauFormation: texte("niveauFormation"),
      competencesCles: Array.isArray(element["competencesCles"]) ? (element["competencesCles"] as string[]) : [],
      dateFinContrat: texte("dateFinContrat") || null,
    });
  }
  return { collaborateurs, champsManquants: [...manquants], lignesIllisibles };
}

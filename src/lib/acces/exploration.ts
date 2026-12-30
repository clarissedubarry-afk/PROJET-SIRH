import { type Droits, voitTousLesCollaborateurs, voitTousLesSalaires } from "./droits";
import type { Collaborateur, ProfilAcces } from "@/lib/collaborateurs/types";

// Ces identités n'existent que dans l'exploration, jamais dans Lovable Cloud.
export function droitsExplores(profil: ProfilAcces): Droits {
  return { profil, espaces: [], idCollaborateur: profil === "RH_ADMIN" ? "DEMO001" : profil === "MANAGER" ? "DEMO002" : "DEMO003" };
}

export function collaborateursExplores(liste: Collaborateur[], droits: Droits) {
  return liste.filter((personne) =>
    (!personne.archiveLe || droits.profil === "RH_ADMIN") &&
    (voitTousLesCollaborateurs(droits) || personne.id === droits.idCollaborateur ||
      (droits.profil === "MANAGER" && personne.idManager === droits.idCollaborateur)),
  ).map((personne) => ({ ...personne, salaireBrutMensuel: voitTousLesSalaires(droits) || personne.id === droits.idCollaborateur ? personne.salaireBrutMensuel : null }));
}

/** Mise à jour locale par identifiant, sans suppression ni réactivation des archives. */
export function appliquerImportExplore(liste: Collaborateur[], fichier: Collaborateur[], droits: Droits): Collaborateur[] {
  if (droits.profil !== "RH_ADMIN") throw new Error("Import réservé à l’administrateur RH simulé.");
  const index = new Map(liste.map((personne) => [personne.id, personne]));
  for (const personne of fichier) {
    const ancienne = index.get(personne.id);
    index.set(personne.id, { ...ancienne, ...personne });
  }
  return [...index.values()];
}

const commun = { dateNaissance: "1994-06-12", dateEmbauche: "2022-09-01", niveauClassification: "Cadre", salaireBrutMensuel: 3200, tauxTempsTravail: 100, soldeCp: 18, soldeRtt: 6, niveauFormation: "Bac+5", competencesCles: ["Excel"], dateFinContrat: null };
export const COLLABORATEURS_EXPLORATION: Collaborateur[] = [
  { ...commun, id: "DEMO001", prenom: "Julie", nom: "Martin", email: "julie@example.test", typeContrat: "CDI", codeService: "RH", intitulePoste: "Responsable RH", profilAcces: "RH_ADMIN", idManager: null },
  { ...commun, id: "DEMO002", prenom: "Thomas", nom: "Leroy", email: "thomas@example.test", typeContrat: "CDI", codeService: "SI", intitulePoste: "Responsable SI", profilAcces: "MANAGER", idManager: null },
  { ...commun, id: "DEMO003", prenom: "Emma", nom: "Garcia", email: "emma@example.test", typeContrat: "CDD", codeService: "SI", intitulePoste: "Technicienne SI", profilAcces: "COLLABORATEUR", idManager: "DEMO002" },
  { ...commun, id: "DEMO004", prenom: "Lucas", nom: "Bernard", email: "lucas@example.test", typeContrat: "CDI", codeService: "RH", intitulePoste: "Gestionnaire RH", profilAcces: "COLLABORATEUR", idManager: "DEMO001", archiveLe: "2026-12-01T10:00:00Z" },
];
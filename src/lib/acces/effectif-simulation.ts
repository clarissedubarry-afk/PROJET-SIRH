import exemple from "../../../public/exemple-collaborateurs.csv?raw";
import { analyserCsv } from "@/lib/collaborateurs/import-csv";
import type { Collaborateur } from "@/lib/collaborateurs/types";
import { droitsPersonne } from "./ecrans-simulation";
import { ESPACES_METIER, type Droits } from "./droits";
import { type EtatSimulation } from "./simulation-admin";

export const lireEffectif = (texte: string) => analyserCsv(completerColonnesExemple(texte));

export function profilCsv(liste: Collaborateur[], droits: Droits): Droits {
  const possibles = liste.filter((p) => !p.archiveLe && p.profilAcces === droits.profil);
  if (possibles.some((p) => p.id === droits.idCollaborateur)) return droits;
  const p = possibles[0];
  return p ? droitsPersonne(p) : { ...droits, idCollaborateur: null };
}

export function simulationCsv(liste = lireEffectif(exemple).collaborateurs): EtatSimulation {
  return {
    collaborateurs: liste,
    historique: [],
    comptes: liste.map((p) => ({
      id: p.id,
      email: p.email,
      idCollaborateur: p.id,
      profil: p.profilAcces,
      espaces: p.profilAcces === "RH_ADMIN" ? [...ESPACES_METIER] : droitsPersonne(p).espaces,
      desactive: false,
    })),
  };
}
const COLONNES_AJOUTEES = ["niveau_formation", "competences_cles", "date_fin_contrat"];

/**
 * Complète le fichier d'exemple (16 colonnes) avec les colonnes manquantes, vides, pour que le
 * lecteur CSV commun (19 colonnes) l'accepte. Une colonne déjà présente n'est pas ajoutée.
 */
export function completerColonnesExemple(texte: string): string {
  const lignes = texte
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/);
  const entete = lignes[0] ?? "";
  const separateur = entete.includes(";") ? ";" : ",";
  const manquantes = COLONNES_AJOUTEES.filter((c) => !entete.split(separateur).includes(c));
  if (manquantes.length === 0) return lignes.join("\n");
  const vide = separateur.repeat(manquantes.length);
  return [
    entete + separateur + manquantes.join(separateur),
    ...lignes.slice(1).map((l) => (l.trim() ? l + vide : l)),
  ].join("\n");
}

import Papa from "papaparse";
import { COLONNES_CSV, type Collaborateur } from "./types";
import { versImport } from "./conversion";

/** Les 19 colonnes du fichier d'import, UTF-8 compatible Excel, sans formules exécutables. */
export function creerCsvCollaborateurs(collaborateurs: Collaborateur[]): string {
  const lignes = collaborateurs.map((personne) => {
    const ligne = { ...versImport(personne), competences_cles: personne.competencesCles.join("|") };
    return COLONNES_CSV.map((colonne) => ligne[colonne] ?? "");
  });
  return "\uFEFF" + Papa.unparse({ fields: [...COLONNES_CSV], data: lignes }, { delimiter: ";", newline: "\r\n", escapeFormulae: true });
}
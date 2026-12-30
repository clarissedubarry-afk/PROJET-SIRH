import { describe, expect, it } from "vitest";
import Papa from "papaparse";
import { creerCsvCollaborateurs } from "./export-csv";
import { COLLABORATEURS_EXPLORATION } from "@/lib/acces/exploration";
import { COLONNES_CSV } from "./types";

describe("Export CSV", () => {
  it("exporte les 19 colonnes, les accents, les nombres et les compétences", () => {
    const personne = COLLABORATEURS_EXPLORATION[0];
    if (!personne) throw new Error("Exemple absent");
    const csv = creerCsvCollaborateurs([{ ...personne, prenom: "Émilie", salaireBrutMensuel: 3200.5, competencesCles: ["Excel", "Paie"], intitulePoste: 'RH; "équipe"' }]);
    const resultat = Papa.parse<Record<string, string>>(csv, { header: true, delimiter: ";" });
    expect(resultat.meta.fields).toEqual([...COLONNES_CSV]);
    expect(resultat.data[0]?.['prenom']).toBe("Émilie");
    expect(resultat.data[0]?.['salaire_brut_mensuel']).toBe("3200.5");
    expect(resultat.data[0]?.['competences_cles']).toBe("Excel|Paie");
    expect(resultat.data[0]?.['intitule_poste']).toBe('RH; "équipe"');
    expect(csv.startsWith("\uFEFF")).toBe(true);
  });
  it("neutralise les formules dans les textes", () => {
    const personne = COLLABORATEURS_EXPLORATION[0];
    if (!personne) throw new Error("Exemple absent");
    const csv = creerCsvCollaborateurs([{ ...personne, nom: "=1+1" }]);
    expect(Papa.parse<Record<string, string>>(csv, { header: true, delimiter: ";" }).data[0]?.['nom']).toBe("'=1+1");
  });
});
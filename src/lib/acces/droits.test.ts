import { describe, expect, it } from "vitest";
import { AUCUN_DROIT, aDesDroits, peutExporterCollaborateurs, peutImporter, voitTousLesCollaborateurs, voitTousLesSalaires, type Droits } from "./droits";

const droits = (d: Partial<Droits>): Droits => ({ ...AUCUN_DROIT, ...d });

describe("droits d'accès", () => {
  it("réserve l’export CSV à RH_ADMIN, indépendamment des espaces métier", () => {
    expect(peutExporterCollaborateurs(droits({ profil: "RH_ADMIN" }))).toBe(true);
    expect(peutExporterCollaborateurs(droits({ profil: "MANAGER", espaces: ["GTA", "PAIE", "RECRUTEMENT"] }))).toBe(false);
    expect(peutExporterCollaborateurs(droits({ profil: "COLLABORATEUR", espaces: ["PAIE"] }))).toBe(false);
    expect(peutExporterCollaborateurs(AUCUN_DROIT)).toBe(false);
  });
  it("seul RH_ADMIN peut importer", () => {
    expect(peutImporter(droits({ profil: "RH_ADMIN" }))).toBe(true);
    expect(peutImporter(droits({ profil: "MANAGER", espaces: ["GTA", "PAIE", "RECRUTEMENT"] }))).toBe(false);
  });

  it("l'espace Paie voit les salaires, GTA et Recrutement non", () => {
    expect(voitTousLesSalaires(droits({ profil: "COLLABORATEUR", espaces: ["PAIE"] }))).toBe(true);
    expect(voitTousLesSalaires(droits({ profil: "MANAGER", espaces: ["GTA", "RECRUTEMENT"] }))).toBe(false);
  });

  it("un manager sans espace ne voit pas toute la liste", () => {
    expect(voitTousLesCollaborateurs(droits({ profil: "MANAGER" }))).toBe(false);
    expect(voitTousLesCollaborateurs(droits({ profil: "MANAGER", espaces: ["GTA"] }))).toBe(true);
  });

  it("un nouveau compte n'a aucun droit", () => {
    expect(aDesDroits(AUCUN_DROIT)).toBe(false);
  });
});

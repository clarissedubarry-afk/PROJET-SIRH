import { describe, expect, it } from "vitest";
import { anomaliesParCollaborateur, correspondAuType } from "./anomalies";
import type { Collaborateur } from "./types";

const base: Collaborateur = {
  id: "1", nom: "MULLER", prenom: "Marine", email: "m.muller@ex.fr", dateNaissance: "1990-01-01",
  dateEmbauche: "2020-01-01", typeContrat: "CDI", codeService: "RH", intitulePoste: "Chargée RH",
  niveauClassification: "", salaireBrutMensuel: 2500, tauxTempsTravail: 100, soldeCp: 0, soldeRtt: 0,
  idManager: null, profilAcces: "COLLABORATEUR", niveauFormation: "", competencesCles: [], dateFinContrat: null,
};

describe("anomaliesParCollaborateur", () => {
  it("signale les deux fiches qui partagent une adresse e-mail", () => {
    const a = anomaliesParCollaborateur([base, { ...base, id: "2", prenom: "Mickael", email: "M.Muller@ex.fr" }]);
    expect(a.get("1")?.[0]?.champ).toBe("email");
    expect(a.get("2")?.[0]?.message).toContain("Marine MULLER (1)");
  });

  it("signale un CDD, une alternance ou un stage sans date de fin", () => {
    const a = anomaliesParCollaborateur([{ ...base, typeContrat: "CDD" }]);
    expect(a.get("1")).toEqual([{ type: "DATE_FIN_MANQUANTE", champ: "dateFinContrat", message: "Date de fin non renseignée pour un contrat CDD" }]);
  });

  it("ne signale rien pour un CDI sans date de fin ni un CDD avec date de fin", () => {
    const a = anomaliesParCollaborateur([base, { ...base, id: "2", email: "x@ex.fr", typeContrat: "CDD", dateFinContrat: "2027-01-01" }]);
    expect(a.size).toBe(0);
  });

  it("liste tous les motifs d'une même personne", () => {
    const a = anomaliesParCollaborateur([{ ...base, typeContrat: "Stage" }, { ...base, id: "2" }]);
    expect(a.get("1")?.map((x) => x.type)).toEqual(["EMAIL_EN_DOUBLE", "DATE_FIN_MANQUANTE"]);
  });

  it("filtre par type : garde la personne si au moins un motif correspond", () => {
    const a = anomaliesParCollaborateur([{ ...base, typeContrat: "Stage" }, { ...base, id: "2" }]);
    expect(correspondAuType(a.get("1"), "DATE_FIN_MANQUANTE")).toBe(true);
    expect(correspondAuType(a.get("2"), "DATE_FIN_MANQUANTE")).toBe(false);
    expect(correspondAuType(a.get("2"), null)).toBe(true);
  });
});

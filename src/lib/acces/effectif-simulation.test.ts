import { expect, it } from "vitest";
import { simulationCsv, profilCsv } from "./effectif-simulation";
import { droitsExplores } from "./exploration";
it("reprend les 100 matricules du CSV et uniquement eux", () => {
  const etat = simulationCsv();
  expect(etat.collaborateurs).toHaveLength(100);
  expect(etat.comptes.map((c) => c.idCollaborateur)).toEqual(etat.collaborateurs.map((p) => p.id));
  expect(etat.collaborateurs.some((p) => p.id.startsWith("DEMO"))).toBe(false);
  for (const role of ["RH_ADMIN", "MANAGER", "COLLABORATEUR"] as const) {
    const droits = profilCsv(etat.collaborateurs, droitsExplores(role));
    expect(etat.collaborateurs.find((p) => p.id === droits.idCollaborateur)?.profilAcces).toBe(
      role,
    );
  }
});
it("un import plus court remplace tout l'effectif", () => {
  const liste = simulationCsv().collaborateurs.slice(0, 2);
  expect(simulationCsv(liste).collaborateurs).toEqual(liste);
  expect(simulationCsv(liste).comptes).toHaveLength(2);
});

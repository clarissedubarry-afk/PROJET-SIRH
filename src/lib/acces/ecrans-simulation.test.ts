import { describe, expect, it } from "vitest";
import { COLLABORATEURS_EXPLORATION } from "./exploration";
import {
  accesAutorise,
  cheminAutorise,
  configParDefaut,
  configValide,
  droitsPersonne,
  ecransAccessibles,
  fichesSimulees,
  lireAccesEnregistres,
  modifierUtilisateurSimule,
  specAcces,
  LIGNES_ACCES,
} from "./ecrans-simulation";

const base = configParDefaut();
const [julie, thomas, emma] = COLLABORATEURS_EXPLORATION as [
  (typeof COLLABORATEURS_EXPLORATION)[number],
  (typeof COLLABORATEURS_EXPLORATION)[number],
  (typeof COLLABORATEURS_EXPLORATION)[number],
];

describe("Attribution simulée des accès aux écrans (V46)", () => {
  it("reprend les 16 écrans et les valeurs par défaut de la maquette", () => {
    expect(LIGNES_ACCES).toHaveLength(16);
    expect(ecransAccessibles(base, "RH_ADMIN")).toHaveLength(16);
    expect(ecransAccessibles(base, "MANAGER").map((l) => l.id)).toEqual([
      "annuaire",
      "gta",
      "paie",
      "administration",
      "recrutement:Offres",
      "recrutement:Candidatures",
      "recrutement:Matching",
      "recrutement:Calendrier",
      "recrutement:Intégration",
      "recrutement:Statistiques",
      "recrutement:Présentation",
    ]);
    expect(ecransAccessibles(base, "COLLABORATEUR").map((l) => l.id)).toEqual([
      "annuaire",
      "gta",
      "paie",
      "recrutement:Offres",
      "recrutement:Candidatures",
    ]);
  });
  it("verrouille les écrans réservés et garde la gestion des droits aux RH", () => {
    expect(specAcces("comptes", "RH_ADMIN")).toMatchObject({ verrouille: true, force: true });
    expect(specAcces("recrutement:Vivier", "MANAGER")).toMatchObject({
      verrouille: true,
      force: false,
    });
    expect(specAcces("recrutement:Statistiques", "COLLABORATEUR")).toMatchObject({
      verrouille: true,
      force: false,
    });
    expect(specAcces("recrutement:Statistiques", "MANAGER").verrouille).toBe(false);
    expect(specAcces("paie", "MANAGER").perimetre).toBe("self");
  });
  it("refuse d'enregistrer une limite de rôle contournée", () => {
    expect(configValide(base)).toBe(true);
    expect(configValide({ ...base, comptes: [false, false, false] })).toBe(false);
    expect(configValide({ ...base, "recrutement:Vivier": [true, true, false] })).toBe(false);
    expect(configValide({ ...base, gta: [true] })).toBe(false);
  });
  it("masque un onglet désactivé, puis le rend après restauration", () => {
    const modifie = { ...base, "recrutement:Statistiques": [true, false, false] };
    expect(cheminAutorise(modifie, "/recrutement/statistiques", "MANAGER")).toBe(false);
    expect(cheminAutorise(modifie, "/recrutement/statistiques", "RH_ADMIN")).toBe(true);
    expect(cheminAutorise(base, "/recrutement/statistiques", "MANAGER")).toBe(true);
  });
  it("refuse les accès directs hors périmètre et tout écran d'un compte désactivé", () => {
    expect(cheminAutorise(base, "/comptes", "COLLABORATEUR")).toBe(false);
    expect(cheminAutorise(base, "/recrutement/calendrier", "COLLABORATEUR")).toBe(false);
    expect(cheminAutorise(base, "/recrutement/vivier", "MANAGER")).toBe(false);
    expect(cheminAutorise(base, "/parametres", "MANAGER")).toBe(false);
    expect(cheminAutorise(base, "/recrutement", "COLLABORATEUR")).toBe(true);
    expect(cheminAutorise(base, "/vue-ensemble", "COLLABORATEUR", true)).toBe(false);
    expect(accesAutorise(base, "paie", "Variables", "MANAGER")).toBe(false);
    expect(accesAutorise(base, "paie", "Mon bulletin", "MANAGER")).toBe(true);
    expect(accesAutorise(base, "gta", "Éléments paie", "MANAGER")).toBe(false);
  });
  it("relit la sauvegarde locale sans laisser passer une valeur interdite", () => {
    const lu = lireAccesEnregistres(
      JSON.stringify({
        config: {
          comptes: [false, true, true],
          gta: [true, false, "x"],
          "recrutement:Entretiens": [true, false, false],
        },
        checks: [1, 0],
      }),
    );
    expect(lu.config["comptes"]).toEqual([true, false, false]);
    expect(lu.config["gta"]).toEqual([true, false, true]);
    expect(lu.config["recrutement:Calendrier"]).toEqual([true, false, false]);
    expect(lu.recette).toEqual([true, false]);
    expect(lireAccesEnregistres("{illisible").config).toEqual(base);
  });
  it("limite les fiches : manager équipe directe et soi, collaborateur soi, écran masqué aucune", () => {
    expect(
      fichesSimulees(COLLABORATEURS_EXPLORATION, droitsPersonne(thomas), base).map((p) => p.id),
    ).toEqual(["DEMO002", "DEMO003"]);
    expect(
      fichesSimulees(COLLABORATEURS_EXPLORATION, droitsPersonne(emma), base).map((p) => p.id),
    ).toEqual(["DEMO003"]);
    expect(
      fichesSimulees(COLLABORATEURS_EXPLORATION, droitsPersonne(thomas), {
        ...base,
        annuaire: [true, false, true],
      }),
    ).toEqual([]);
    expect(
      fichesSimulees(COLLABORATEURS_EXPLORATION, droitsPersonne(thomas), base)[1]
        ?.salaireBrutMensuel,
    ).toBeNull();
  });
  it("protège le dernier RH, les équipes et la hiérarchie lors d'une modification d'utilisateur", () => {
    const liste = COLLABORATEURS_EXPLORATION;
    expect(() =>
      modifierUtilisateurSimule(liste, [], julie.id, {
        profil: "MANAGER",
        idManager: null,
        desactive: false,
      }),
    ).toThrow("administrateur RH");
    expect(() =>
      modifierUtilisateurSimule(liste, [], thomas.id, {
        profil: "COLLABORATEUR",
        idManager: null,
        desactive: false,
      }),
    ).toThrow("équipe");
    expect(() =>
      modifierUtilisateurSimule(liste, [], thomas.id, {
        profil: "MANAGER",
        idManager: emma.id,
        desactive: false,
      }),
    ).toThrow();
    const promue = modifierUtilisateurSimule(liste, [], emma.id, {
      profil: "MANAGER",
      idManager: thomas.id,
      desactive: false,
    }).personnes;
    expect(() =>
      modifierUtilisateurSimule(promue, [], thomas.id, {
        profil: "MANAGER",
        idManager: emma.id,
        desactive: false,
      }),
    ).toThrow("boucle");
    const resultat = modifierUtilisateurSimule(liste, [], emma.id, {
      profil: "COLLABORATEUR",
      idManager: julie.id,
      desactive: true,
    });
    expect(resultat.personnes.find((p) => p.id === emma.id)?.idManager).toBe(julie.id);
    expect(resultat.desactives).toEqual([emma.id]);
    expect(liste.find((p) => p.id === emma.id)?.idManager).toBe(thomas.id);
  });
  it("refuse toujours le vivier au collaborateur, même avec une sauvegarde locale trafiquée", () => {
    const force = lireAccesEnregistres(JSON.stringify({ config: { "recrutement:Vivier": [true, true, true] } })).config;
    expect(force["recrutement:Vivier"]).toEqual([true, false, false]);
    for (const config of [base, force]) {
      expect(cheminAutorise(config, "/recrutement/vivier", "COLLABORATEUR")).toBe(false);
      expect(accesAutorise(config, "recrutement", "Vivier", "COLLABORATEUR")).toBe(false);
      expect(ecransAccessibles(config, "COLLABORATEUR").some((l) => l.id === "recrutement:Vivier")).toBe(false);
    }
    expect(configValide({ ...base, "recrutement:Vivier": [true, false, true] })).toBe(false);
  });
  it("réserve les variables de paie aux RH", () => {
    expect(accesAutorise(base, "paie", "Variables", "MANAGER")).toBe(false);
  });
});

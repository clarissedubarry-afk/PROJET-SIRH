import { describe, expect, it } from "vitest";
import { filtrerParStatut } from "./statut";

const liste = [
  { id: "A", archiveLe: null },
  { id: "B", archiveLe: "2026-11-30T10:00:00Z" },
  { id: "C" },
];

describe("filtrerParStatut", () => {
  it("Actifs : seulement les fiches non archivées", () => {
    expect(filtrerParStatut(liste, "actifs").map((c) => c.id)).toEqual(["A", "C"]);
  });
  it("Archivés : seulement les fiches archivées", () => {
    expect(filtrerParStatut(liste, "archives").map((c) => c.id)).toEqual(["B"]);
  });
  it("Tous : toutes les fiches", () => {
    expect(filtrerParStatut(liste, "tous")).toHaveLength(3);
  });
});

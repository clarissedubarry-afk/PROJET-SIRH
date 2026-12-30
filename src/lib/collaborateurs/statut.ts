// Statut d'une fiche dans l'annuaire : active ou archivée (retirée des listes actives).
import type { Collaborateur } from "./types";

export const STATUTS = ["actifs", "archives", "tous"] as const;
export type Statut = (typeof STATUTS)[number];

export const LIBELLES_STATUTS: Record<Statut, string> = {
  actifs: "Actifs",
  archives: "Archivés",
  tous: "Tous",
};

export const estArchive = (c: Pick<Collaborateur, "archiveLe">) => !!c.archiveLe;

/** Garde seulement les fiches du statut demandé. */
export function filtrerParStatut<T extends Pick<Collaborateur, "archiveLe">>(liste: T[], statut: Statut): T[] {
  if (statut === "tous") return liste;
  return liste.filter((c) => (statut === "archives" ? estArchive(c) : !estArchive(c)));
}

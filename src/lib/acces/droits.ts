// Règles d'accès affichées dans l'application.
// La vraie protection est dans la base de données : ces règles servent seulement
// à montrer ou cacher des boutons et des menus, en cohérence avec la base.
import type { ProfilAcces } from "@/lib/collaborateurs/types";

export const ESPACES_METIER = ["GTA", "PAIE", "RECRUTEMENT"] as const;
export type EspaceMetier = (typeof ESPACES_METIER)[number];

export const LIBELLES_ESPACES: Record<EspaceMetier, string> = {
  GTA: "GTA — temps & absences",
  PAIE: "Paie",
  RECRUTEMENT: "Recrutement",
};

export interface Droits {
  profil: ProfilAcces | null; // null = aucun droit attribué
  espaces: EspaceMetier[];
  idCollaborateur: string | null; // fiche collaborateur reliée au compte
}

export const AUCUN_DROIT: Droits = { profil: null, espaces: [], idCollaborateur: null };

export const estRhAdmin = (d: Droits) => d.profil === "RH_ADMIN";

/** Importer et attribuer des droits : réservé aux administrateurs RH. */
export const peutImporter = (d: Droits) => estRhAdmin(d);
export const peutGererLesComptes = (d: Droits) => estRhAdmin(d);
/** Administration du personnel (dossiers, historique, GED) : réservée aux administrateurs RH. */
export const peutAdministrerPersonnel = (d: Droits) => estRhAdmin(d);
export const peutExporterCollaborateurs = (d: Droits) => estRhAdmin(d);

/** Voir toute la liste : administrateur RH, ou n'importe quel espace métier. */
export const voitTousLesCollaborateurs = (d: Droits) => estRhAdmin(d) || d.espaces.length > 0;

/** Entrer dans le module GTA : administrateur RH, ou compte membre de l'espace GTA. */
export const peutVoirGta = (d: Droits) => estRhAdmin(d) || d.espaces.includes("GTA");

/** Voir les salaires de tous : administrateur RH ou espace Paie (chacun voit aussi le sien). */
export const voitTousLesSalaires = (d: Droits) => estRhAdmin(d) || d.espaces.includes("PAIE");

/** Un compte sans profil ni espace ni fiche reliée ne voit rien. */
export const aDesDroits = (d: Droits) => d.profil !== null || d.espaces.length > 0 || d.idCollaborateur !== null;

/** Résumé lisible, ex. « Manager · GTA, Paie ». */
export function resumeDroits(d: Droits, libellesProfils: Record<ProfilAcces, string>) {
  if (!aDesDroits(d)) return "Aucun droit attribué";
  const profil = d.profil ? libellesProfils[d.profil] : "Sans profil";
  const espaces = d.espaces.map((e) => (e === "PAIE" ? "Paie" : e === "RECRUTEMENT" ? "Recrutement" : e));
  return espaces.length ? `${profil} · ${espaces.join(", ")}` : profil;
}

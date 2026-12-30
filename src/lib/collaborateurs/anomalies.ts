// Repère les fiches à corriger (ex. e-mail en double, date de fin manquante).
// Les anomalies sont recalculées à partir des fiches : une fois la fiche corrigée, le signalement disparaît.
import { CONTRATS_A_DUREE_LIMITEE, type Collaborateur } from "./types";

/** Catégories d'anomalies : identifiants stables, pour pouvoir ajouter d'autres règles plus tard. */
export const CATEGORIES_ANOMALIES = {
  EMAIL_EN_DOUBLE: "Adresse e-mail en double",
  DATE_FIN_MANQUANTE: "Date de fin de contrat manquante",
} as const;
export type TypeAnomalie = keyof typeof CATEGORIES_ANOMALIES;
export const TYPES_ANOMALIES = Object.keys(CATEGORIES_ANOMALIES) as TypeAnomalie[];

export interface Anomalie {
  type: TypeAnomalie;
  champ: "email" | "dateFinContrat";
  message: string;
}

/** Garde un collaborateur si au moins une de ses anomalies est du type choisi (null = toutes). */
export function correspondAuType(anomalies: Anomalie[] | undefined, type: TypeAnomalie | null) {
  if (!anomalies || anomalies.length === 0) return false;
  return type === null || anomalies.some((a) => a.type === type);
}

/** Renvoie, pour chaque identifiant de collaborateur, la liste de ses anomalies (absent = rien à corriger). */
export function anomaliesParCollaborateur(liste: Collaborateur[]): Map<string, Anomalie[]> {
  const parEmail = new Map<string, Collaborateur[]>();
  for (const c of liste) {
    const cle = c.email.trim().toLowerCase();
    parEmail.set(cle, [...(parEmail.get(cle) ?? []), c]);
  }

  const resultat = new Map<string, Anomalie[]>();
  for (const c of liste) {
    const anomalies: Anomalie[] = [];
    const memeEmail = (parEmail.get(c.email.trim().toLowerCase()) ?? []).filter((x) => x.id !== c.id);
    if (memeEmail.length > 0) {
      const noms = memeEmail.map((x) => `${x.prenom} ${x.nom} (${x.id})`).join(", ");
      anomalies.push({ type: "EMAIL_EN_DOUBLE", champ: "email", message: `Adresse e-mail en double : aussi utilisée par ${noms}` });
    }
    if (CONTRATS_A_DUREE_LIMITEE.includes(c.typeContrat) && !c.dateFinContrat) {
      anomalies.push({ type: "DATE_FIN_MANQUANTE", champ: "dateFinContrat", message: `Date de fin non renseignée pour un contrat ${c.typeContrat}` });
    }
    if (anomalies.length > 0) resultat.set(c.id, anomalies);
  }
  return resultat;
}

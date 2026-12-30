import { ESPACES_METIER, type Droits, type EspaceMetier } from "./droits";
import { appliquerImportExplore } from "./exploration";
import { PROFILS_ACCES, type Collaborateur, type ProfilAcces } from "@/lib/collaborateurs/types";

export interface CompteSimule { id: string; email: string; idCollaborateur: string; profil: ProfilAcces; espaces: EspaceMetier[]; desactive: boolean }
export interface TraceSimulation { id: string; cible: string; action: string; date: string; auteur: string }
export interface EtatSimulation { collaborateurs: Collaborateur[]; comptes: CompteSimule[]; historique: TraceSimulation[] }
export type ActionSimulation =
  | { type: "importer"; fichier: Collaborateur[] }
  | { type: "corriger"; id: string; email: string; dateFinContrat: string }
  | { type: "archiver"; id: string; nouveauManager: string }
  | { type: "reactiver"; id: string; profil: ProfilAcces; espaces: EspaceMetier[] }
  | { type: "compte"; compte: CompteSimule };

function verifierDroits(profil: ProfilAcces, espaces: EspaceMetier[]) {
  if (!PROFILS_ACCES.includes(profil) || espaces.some(e => !ESPACES_METIER.includes(e))) throw new Error("Droits invalides.");
}

/** Toutes les écritures de simulation restent locales, atomiques et réservées au RH simulé. */
export function appliquerActionSimulation(etat: EtatSimulation, action: ActionSimulation, droits: Droits, date = new Date().toISOString(), identifiant = crypto.randomUUID()): EtatSimulation {
  if (droits.profil !== "RH_ADMIN") throw new Error("Action réservée à l’administrateur RH simulé.");
  const trace = (cible: string, libelle: string) => [...etat.historique, { id: identifiant, cible, action: libelle, date, auteur: "Simulation RH" }];
  if (action.type === "importer") return { ...etat, collaborateurs: appliquerImportExplore(etat.collaborateurs, action.fichier, droits) };
  if (action.type === "compte") {
    verifierDroits(action.compte.profil, action.compte.espaces);
    const ancien = etat.comptes.find(c => c.id === action.compte.id);
    if (!ancien) throw new Error("Compte fictif introuvable.");
    const fiche = etat.collaborateurs.find(p => p.id === action.compte.idCollaborateur);
    if (action.compte.idCollaborateur && (!fiche || fiche.archiveLe)) throw new Error("Choisissez une fiche active.");
    if (etat.comptes.some(c => c.id !== ancien.id && c.idCollaborateur && c.idCollaborateur === action.compte.idCollaborateur)) throw new Error("Cette fiche possède déjà un compte.");
    if (ancien.profil === "RH_ADMIN" && !ancien.desactive && action.compte.profil !== "RH_ADMIN" && !etat.comptes.some(c => c.id !== ancien.id && c.profil === "RH_ADMIN" && !c.desactive)) throw new Error("Conservez un administrateur RH actif.");
    return { ...etat, comptes: etat.comptes.map(c => c.id === ancien.id ? { ...action.compte, espaces: [...new Set(action.compte.espaces)], desactive: ancien.desactive } : c), historique: trace(ancien.id, "Droits modifiés") };
  }
  const personne = etat.collaborateurs.find(p => p.id === action.id);
  if (!personne) throw new Error("Fiche fictive introuvable.");
  if (action.type === "corriger") {
    if (personne.archiveLe) throw new Error("Réactivez la fiche avant de la corriger.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(action.email.trim())) throw new Error("Adresse e-mail invalide.");
    if (action.dateFinContrat && (Number.isNaN(Date.parse(action.dateFinContrat)) || new Date(action.dateFinContrat).toISOString().slice(0, 10) !== action.dateFinContrat || action.dateFinContrat < personne.dateEmbauche)) throw new Error("Date de fin invalide ou antérieure à l’embauche.");
    return { ...etat, collaborateurs: etat.collaborateurs.map(p => p.id === personne.id ? { ...p, email: action.email.trim(), dateFinContrat: action.dateFinContrat || null } : p), historique: trace(personne.id, "Fiche corrigée") };
  }
  const compte = etat.comptes.find(c => c.idCollaborateur === personne.id);
  if (action.type === "archiver") {
    if (personne.archiveLe) return etat;
    if (compte?.profil === "RH_ADMIN" && !etat.comptes.some(c => c.id !== compte.id && c.profil === "RH_ADMIN" && !c.desactive)) throw new Error("Le dernier administrateur actif ne peut pas être archivé.");
    const equipe = etat.collaborateurs.filter(p => p.idManager === personne.id && !p.archiveLe);
    const remplacant = etat.collaborateurs.find(p => p.id === action.nouveauManager && p.id !== personne.id && p.profilAcces === "MANAGER" && !p.archiveLe);
    if (equipe.length && (!remplacant || remplacant.idManager === personne.id)) throw new Error("Choisissez un autre manager actif pour l’équipe.");
    return { ...etat, collaborateurs: etat.collaborateurs.map(p => p.id === personne.id ? { ...p, archiveLe: date } : equipe.some(m => m.id === p.id) ? { ...p, idManager: action.nouveauManager } : p), comptes: etat.comptes.map(c => c.id === compte?.id ? { ...c, desactive: true } : c), historique: trace(personne.id, "Archivage") };
  }
  if (!personne.archiveLe) return etat;
  verifierDroits(action.profil, action.espaces);
  return { ...etat, collaborateurs: etat.collaborateurs.map(p => p.id === personne.id ? { ...p, archiveLe: null } : p), comptes: etat.comptes.map(c => c.id === compte?.id ? { ...c, profil: action.profil, espaces: [...new Set(action.espaces)], desactive: false } : c), historique: trace(personne.id, "Réactivation") };
}

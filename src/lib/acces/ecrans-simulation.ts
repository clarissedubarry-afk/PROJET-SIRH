// Attribution simulée des accès aux écrans (maquette V46) : règles pures, données fictives uniquement.
// Rien ici ne lit ni ne modifie les droits réels : la vraie protection reste dans la base.
import type { Droits } from "./droits";
import { collaborateursExplores } from "./exploration";
import { PROFILS_ACCES, type Collaborateur, type ProfilAcces } from "@/lib/collaborateurs/types";

export const CLE_STOCKAGE_ACCES = "rheunis-recrutement-droits-v3";
export const ONGLETS_ACCES = [
  "Droits par rôle",
  "Utilisateurs",
  "Tester les accès",
  "Recette",
] as const;
export type OngletAcces = (typeof ONGLETS_ACCES)[number];

export interface LigneAcces {
  id: string;
  groupe: string;
  nom: string;
  perimetre: string;
  defaut: readonly [boolean, boolean, boolean];
}
const ligne = (
  id: string,
  groupe: string,
  nom: string,
  perimetre: string,
  v: [number, number, number],
): LigneAcces => ({ id, groupe, nom, perimetre, defaut: [!!v[0], !!v[1], !!v[2]] });

/** Les 16 écrans de la grille, dans l'ordre de la maquette (colonnes : RH, manager, collaborateur). */
export const LIGNES_ACCES: LigneAcces[] = [
  ligne(
    "annuaire",
    "Socle RH",
    "Fiches collaborateurs",
    "RH : entreprise · Manager : équipe directe + soi · Collaborateur : soi",
    [1, 1, 1],
  ),
  ligne(
    "gta",
    "GTA",
    "Temps, congés et absences",
    "Équipe directe pour le manager ; demandes et soldes personnels pour le collaborateur",
    [1, 1, 1],
  ),
  ligne(
    "paie",
    "Paie",
    "Paie / bulletin personnel",
    "RH : suivi des variables · Manager et collaborateur : leur propre bulletin uniquement",
    [1, 1, 1],
  ),
  ligne(
    "administration",
    "ADP",
    "Dossiers administratifs",
    "Équipe directe + soi pour le manager · propre dossier pour le collaborateur",
    [1, 1, 0],
  ),
  ligne(
    "recrutement:Offres",
    "Recrutement",
    "Offres internes",
    "RH : toutes les annonces ; manager : ses annonces uniquement, avec validation RH obligatoire ; collaborateur : toutes les offres publiées",
    [1, 1, 1],
  ),
  ligne(
    "recrutement:Candidatures",
    "Recrutement",
    "Candidatures",
    "Manager : ses offres · Collaborateur : uniquement ses candidatures et son CV",
    [1, 1, 1],
  ),
  ligne(
    "recrutement:Matching",
    "Recrutement",
    "Matching",
    "RH et manager responsable de l’offre uniquement",
    [1, 1, 0],
  ),
  ligne(
    "recrutement:Calendrier",
    "Recrutement",
    "Calendrier de recrutement",
    "RH et manager responsable de l’offre uniquement",
    [1, 1, 0],
  ),
  ligne(
    "recrutement:Intégration",
    "Recrutement",
    "Intégration",
    "RH et manager responsable de l’offre uniquement",
    [1, 1, 0],
  ),
  ligne(
    "recrutement:Vivier",
    "Recrutement",
    "Vivier et candidats archivés",
    "Accès réservé aux administrateurs RH",
    [1, 0, 0],
  ),
  ligne(
    "recrutement:Statistiques",
    "Recrutement",
    "Statistiques",
    "RH : entreprise · Manager : recrutements de ses offres",
    [1, 1, 0],
  ),
  ligne(
    "recrutement:Présentation",
    "Recrutement",
    "Synthèses et exports",
    "RH : entreprise · Manager : son équipe et ses offres",
    [1, 1, 0],
  ),
  ligne(
    "parametres:Charte accessible",
    "Paramètres",
    "Charte accessible",
    "Réservée aux administrateurs RH",
    [1, 0, 0],
  ),
  ligne(
    "parametres:Tests daltonisme",
    "Paramètres",
    "Tests daltonisme",
    "Réservés aux administrateurs RH",
    [1, 0, 0],
  ),
  ligne("import", "Administration", "Import CSV", "Réservé aux administrateurs RH", [1, 0, 0]),
  ligne(
    "comptes",
    "Administration",
    "Gestion des utilisateurs et des droits",
    "Réservé aux administrateurs RH",
    [1, 0, 0],
  ),
];

export type ConfigAcces = Record<string, boolean[]>;
export type Perimetre = "company" | "service" | "team" | "self" | "none";
export const LIBELLES_PERIMETRES: Record<Perimetre, string> = {
  company: "Entreprise",
  service: "Service de la personne",
  team: "Équipe directe et soi",
  self: "Soi",
  none: "Sans périmètre de données",
};

const RH_SEUL = new Set([
  "import",
  "comptes",
  "recrutement:Vivier",
  "parametres:Charte accessible",
  "parametres:Tests daltonisme",
]);
const RECRUTEURS_SEULS = new Set([
  "recrutement:Matching",
  "recrutement:Calendrier",
  "recrutement:Intégration",
  "recrutement:Statistiques",
  "recrutement:Présentation",
]);

/** Verrou et périmètre d'un écran pour un rôle : `force` impose la valeur, `verrouille` interdit de la changer. */
export function specAcces(
  id: string,
  role: ProfilAcces,
): { perimetre: Perimetre; verrouille: boolean; force?: boolean; raison: string } {
  if (
    (RH_SEUL.has(id) && role !== "RH_ADMIN") ||
    (RECRUTEURS_SEULS.has(id) && role === "COLLABORATEUR")
  )
    return {
      perimetre: "none",
      verrouille: true,
      force: false,
      raison: RH_SEUL.has(id)
        ? "Réservé aux administrateurs RH"
        : "Réservé aux RH et managers habilités",
    };
  if (id === "comptes")
    return {
      perimetre: "company",
      verrouille: true,
      force: true,
      raison: "La gestion des droits reste accessible aux RH",
    };
  if (id === "import" || id.startsWith("parametres:"))
    return {
      perimetre: "none",
      verrouille: false,
      raison: "Écran réservé aux RH, sans filtre de données",
    };
  if (id === "paie" && role !== "RH_ADMIN")
    return { perimetre: "self", verrouille: false, raison: "Bulletin personnel uniquement" };
  if (id === "recrutement:Offres" && role === "MANAGER")
    return { perimetre: "self", verrouille: false, raison: "Ses annonces uniquement" };
  if (id === "recrutement:Candidatures" && role === "COLLABORATEUR")
    return {
      perimetre: "self",
      verrouille: false,
      raison: "Ses candidatures et son CV uniquement",
    };
  const perimetre: Perimetre =
    role === "RH_ADMIN"
      ? "company"
      : role === "COLLABORATEUR"
        ? id === "recrutement:Offres"
          ? "company"
          : "self"
        : id.startsWith("recrutement:")
          ? id === "recrutement:Présentation"
            ? "team"
            : "self"
          : "team";
  return {
    perimetre,
    verrouille: false,
    raison:
      id.startsWith("recrutement:") && role === "MANAGER"
        ? "Toujours limité aux annonces dont ce manager est responsable"
        : "",
  };
}

export const configParDefaut = (): ConfigAcces =>
  Object.fromEntries(LIGNES_ACCES.map((l) => [l.id, [...l.defaut]]));

/** Relit la sauvegarde du navigateur : valeurs inconnues ignorées, limites de rôle toujours réimposées. */
export function lireAccesEnregistres(texte: string | null): {
  config: ConfigAcces;
  recette: boolean[];
} {
  const config = configParDefaut();
  let recette: boolean[] = [];
  try {
    const lu = JSON.parse(texte || "null") as {
      config?: Record<string, unknown>;
      checks?: unknown;
    } | null;
    if (lu && typeof lu === "object") {
      const source = { ...(lu.config ?? {}) };
      if (!source["recrutement:Calendrier"] && source["recrutement:Entretiens"])
        source["recrutement:Calendrier"] = source["recrutement:Entretiens"];
      for (const l of LIGNES_ACCES)
        PROFILS_ACCES.forEach((role, i) => {
          const spec = specAcces(l.id, role);
          const valeur = Array.isArray(source[l.id]) ? (source[l.id] as unknown[])[i] : undefined;
          const cible = config[l.id];
          if (!cible) return;
          if (typeof spec.force === "boolean") cible[i] = spec.force;
          else if (typeof valeur === "boolean") cible[i] = valeur;
        });
      if (Array.isArray(lu.checks)) recette = lu.checks.map(Boolean);
    }
  } catch {
    /* sauvegarde illisible : configuration par défaut */
  }
  return { config, recette };
}

/** Une configuration n'est enregistrable que complète et sans limite de rôle contournée. */
export function configValide(config: ConfigAcces): boolean {
  return LIGNES_ACCES.every((l) =>
    PROFILS_ACCES.every((role, i) => {
      const valeur = config[l.id]?.[i];
      const spec = specAcces(l.id, role);
      return (
        typeof valeur === "boolean" && (typeof spec.force !== "boolean" || valeur === spec.force)
      );
    }),
  );
}

/** Règle d'accès à un écran (module + onglet) pour un rôle ; un compte désactivé n'ouvre rien. */
export function accesAutorise(
  config: ConfigAcces,
  module: string,
  onglet: string,
  role: ProfilAcces | null,
  desactive = false,
): boolean {
  if (module === "recrutement" && onglet === "Entretiens") onglet = "Calendrier";
  if (desactive || !role) return false;
  const i = PROFILS_ACCES.indexOf(role);
  if (module === "charte")
    return role === "RH_ADMIN" && !!config["parametres:Charte accessible"]?.[i];
  if (module === "tests")
    return role === "RH_ADMIN" && !!config["parametres:Tests daltonisme"]?.[i];
  if (module === "parametres")
    return (
      role === "RH_ADMIN" &&
      (!onglet || onglet === "Accès & rôles" || !!config[`parametres:${onglet}`]?.[i])
    );
  if (module === "accueil") return true;
  if (module === "recrutement")
    return !onglet || onglet === "Vue d’ensemble" ? true : !!config[`${module}:${onglet}`]?.[i];
  if (module === "gta" && onglet === "Éléments paie") return role === "RH_ADMIN";
  if (module === "paie" && role !== "RH_ADMIN" && onglet && onglet !== "Mon bulletin") return false;
  return !!config[module]?.[i];
}

const ONGLETS_RECRUTEMENT: Record<string, string> = {
  offres: "Offres",
  candidatures: "Candidatures",
  matching: "Matching",
  vivier: "Vivier",
  calendrier: "Calendrier",
  integrations: "Intégration",
  statistiques: "Statistiques",
};

/** Écran de la grille correspondant à une adresse de l'application (accès direct compris). */
export function ecranDuChemin(chemin: string): { module: string; onglet: string } | null {
  const [, premier = "", second = ""] = chemin.replace(/\/+$/, "").split("/");
  if (premier === "vue-ensemble" || premier === "") return { module: "accueil", onglet: "" };
  if (premier === "collaborateurs") return { module: "annuaire", onglet: "" };
  if (premier === "administration-personnel") return { module: "administration", onglet: "" };
  if (premier === "recrutement")
    return {
      module: "recrutement",
      onglet: second ? (ONGLETS_RECRUTEMENT[second] ?? "Inconnu") : "",
    };
  if (["gta", "paie", "import", "comptes", "parametres"].includes(premier))
    return { module: premier, onglet: "" };
  return null;
}

export function cheminAutorise(
  config: ConfigAcces,
  chemin: string,
  role: ProfilAcces | null,
  desactive = false,
): boolean {
  const ecran = ecranDuChemin(chemin);
  return ecran
    ? accesAutorise(config, ecran.module, ecran.onglet, role, desactive)
    : !desactive && !!role;
}

export const ecransAccessibles = (
  config: ConfigAcces,
  role: ProfilAcces | null,
  desactive = false,
) =>
  LIGNES_ACCES.filter((l) => {
    const [m = "", t = ""] = l.id.split(":");
    return accesAutorise(config, m, t, role, desactive);
  });

/** Droits fictifs d'une personne incarnée : le manager est « habilité » sur ses propres annonces, comme dans la maquette. */
export const droitsPersonne = (p: Collaborateur): Droits => ({
  profil: p.profilAcces,
  espaces: p.profilAcces === "MANAGER" ? ["RECRUTEMENT"] : [],
  idCollaborateur: p.id,
});

/** Fiches visibles en simulation : écran masqué = aucune fiche ; l'habilitation recrutement n'élargit pas l'annuaire. */
export const droitsAnnuaire = (droits: Droits): Droits => ({
  ...droits,
  espaces: droits.espaces.filter((e) => e !== "RECRUTEMENT"),
});
export function fichesSimulees(
  liste: Collaborateur[],
  droits: Droits,
  config: ConfigAcces,
  desactive = false,
): Collaborateur[] {
  return accesAutorise(config, "annuaire", "", droits.profil, desactive)
    ? collaborateursExplores(liste, droitsAnnuaire(droits))
    : [];
}

export interface SaisieAccesUtilisateur {
  profil: ProfilAcces;
  idManager: string | null;
  desactive: boolean;
}
/** Rôle, manager direct et état d'un compte fictif : garde un RH actif, une équipe encadrée et une hiérarchie sans boucle. */
export function modifierUtilisateurSimule(
  personnes: Collaborateur[],
  desactives: string[],
  id: string,
  saisie: SaisieAccesUtilisateur,
) {
  const actives = personnes.filter((p) => !p.archiveLe);
  const p = actives.find((x) => x.id === id);
  if (!p || !PROFILS_ACCES.includes(saisie.profil)) throw new Error("Fiche fictive introuvable.");
  const inactif = (x: string) => desactives.includes(x);
  if (
    p.profilAcces === "RH_ADMIN" &&
    (saisie.profil !== "RH_ADMIN" || saisie.desactive) &&
    !actives.some((x) => x.id !== id && x.profilAcces === "RH_ADMIN" && !inactif(x.id))
  )
    throw new Error("Conservez au moins un administrateur RH actif.");
  if (
    actives.some((x) => x.idManager === id) &&
    (saisie.profil === "COLLABORATEUR" || saisie.desactive)
  )
    throw new Error(
      "Réaffectez les membres de son équipe avant de retirer ce rôle ou de désactiver son compte.",
    );
  const manager = saisie.idManager || null;
  if (
    manager &&
    !actives.some(
      (x) => x.id === manager && x.id !== id && x.profilAcces !== "COLLABORATEUR" && !inactif(x.id),
    )
  )
    throw new Error("Choisissez un manager actif.");
  const vus = new Set([id]);
  for (
    let suivant = manager;
    suivant;
    suivant = personnes.find((x) => x.id === suivant)?.idManager ?? null
  ) {
    if (vus.has(suivant)) throw new Error("Ce rattachement créerait une boucle hiérarchique.");
    vus.add(suivant);
  }
  return {
    personnes: personnes.map((x) =>
      x.id === id ? { ...x, profilAcces: saisie.profil, idManager: manager } : x,
    ),
    desactives: saisie.desactive
      ? [...new Set([...desactives, id])]
      : desactives.filter((x) => x !== id),
  };
}

export const TESTS_RECETTE: readonly (readonly [string, string])[] = [
  [
    "Modifier une permission",
    "Désactive les statistiques pour le manager, enregistre puis ouvre un profil manager : cet onglet doit disparaître.",
  ],
  [
    "Vérifier le bulletin du manager",
    "Dans la paie, seul le nom du manager incarné apparaît. Aucun élément de son équipe n’est exposé.",
  ],
  [
    "Contrôler le périmètre direct",
    "Compare le manager choisi et les fiches visibles. Seuls ses collaborateurs directs et sa propre fiche apparaissent.",
  ],
  [
    "Vérifier les candidats archivés",
    "Depuis Tester les accès, choisis un collaborateur puis vérifie Vivier et candidats archivés : accès refusé.",
  ],
  [
    "Changer le rattachement",
    "Dans Utilisateurs, rattache un collaborateur à un autre manager et compare les deux équipes.",
  ],
  [
    "Désactiver un compte",
    "Désactive un collaborateur sans équipe, puis ouvre son profil : aucun écran métier ne doit être disponible.",
  ],
  [
    "Faire valider une annonce",
    "Un manager crée une annonce. Elle reste À valider jusqu’à la publication par un administrateur RH.",
  ],
  [
    "Contrôler la conservation",
    "Enregistre des droits, recharge la page et vérifie que les réglages persistent dans ce navigateur.",
  ],
  [
    "Essayer un lien direct",
    "En profil collaborateur, ouvre directement l’adresse /comptes ou /recrutement/calendrier : l’écran doit afficher Accès refusé.",
  ],
];

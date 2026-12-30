// Lecture et vérification du fichier CSV des collaborateurs.
// Chaque ligne est contrôlée : les lignes en erreur sont écartées, les autres peuvent être importées.
import Papa from "papaparse";
import {
  COLONNES_CSV,
  CONTRATS_A_DUREE_LIMITEE,
  PROFILS_ACCES,
  TYPES_CONTRAT,
  type Collaborateur,
  type ProfilAcces,
  type TypeContrat,
} from "./types";

export interface Probleme {
  ligne: number; // numéro de ligne dans le fichier (l'en-tête est la ligne 1)
  colonne?: string;
  message: string;
}

export interface ResultatImport {
  collaborateurs: Collaborateur[];
  erreurs: Probleme[];
  avertissements: Probleme[];
  colonnesManquantes: string[];
  totalLignes: number;
}

/** Ce que la base contient déjà : sert à vérifier les managers et les e-mails. */
export interface EtatBase {
  ids: Set<string>;
  idParEmail: Map<string, string>;
  /** Identité (nom, prénom, date de naissance) → identifiant déjà en base : détecte un changement d'identifiant. */
  identites?: Map<string, string>;
}

/** Clé d'identité d'une personne, insensible à la casse et aux accents. */
export function cleIdentite(nom: string, prenom: string, dateNaissance: string) {
  const n = (t: string) =>
    t
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  return `${n(nom)}|${n(prenom)}|${dateNaissance}`;
}

/** Table des identités de la base, pour EtatBase.identites. */
export function identitesDe(
  base: Pick<Collaborateur, "id" | "nom" | "prenom" | "dateNaissance">[],
) {
  return new Map(base.map((c) => [cleIdentite(c.nom, c.prenom, c.dateNaissance), c.id]));
}

/* ---------- Petites fonctions de conversion ---------- */

function normaliserEntete(h: string) {
  return h
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\s-]+/g, "_");
}

/** Devine le séparateur à partir de la première ligne : « ; » (Excel français), sinon « , » ou tabulation. */
export function detecterSeparateur(texte: string): string {
  const entete = texte.split(/\r?\n/, 1)[0] ?? "";
  const compte = (s: string) => entete.split(s).length - 1;
  const candidats = [";", ",", "\t"].sort((a, b) => compte(b) - compte(a));
  return compte(candidats[0]!) > 0 ? candidats[0]! : ";";
}

/** "2 500,50 €" → 2500.5 ; renvoie null si ce n'est pas un nombre. */
export function parseNombre(valeur: string): number | null {
  const v = valeur.replace(/[\s\u00a0\u202f€%]/g, "").replace(",", ".");
  if (v === "" || !/^-?\d+(\.\d+)?$/.test(v)) return null;
  return Number(v);
}

/** Taux de temps de travail en % : "80", "80%", "0,8" et "0.8" donnent tous 80. */
export function parseTauxTemps(valeur: string): number | null {
  const n = parseNombre(valeur);
  if (n === null) return null;
  const pct = n > 0 && n <= 1 ? n * 100 : n;
  if (pct <= 0 || pct > 100) return null;
  return Math.round(pct * 100) / 100;
}

/** Accepte AAAA-MM-JJ ou JJ/MM/AAAA et renvoie AAAA-MM-JJ, ou null si la date n'existe pas. */
export function parseDate(valeur: string): string | null {
  const v = valeur.trim();
  let a: number, m: number, j: number;
  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v);
  if (match) {
    [a, m, j] = [Number(match[1]), Number(match[2]), Number(match[3])];
  } else {
    match = /^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/.exec(v);
    if (!match) return null;
    [j, m, a] = [Number(match[1]), Number(match[2]), Number(match[3])];
  }
  const d = new Date(Date.UTC(a, m - 1, j));
  if (d.getUTCFullYear() !== a || d.getUTCMonth() !== m - 1 || d.getUTCDate() !== j) return null;
  return d.toISOString().slice(0, 10);
}

/** "Excel | Paie|  Excel " → ["Excel", "Paie"] (sans doublon ni case vide). */
export function parseCompetences(valeur: string): string[] {
  const vues = new Set<string>();
  const resultat: string[] = [];
  for (const brute of valeur.split("|")) {
    const c = brute.trim();
    if (c && !vues.has(c.toLowerCase())) {
      vues.add(c.toLowerCase());
      resultat.push(c);
    }
  }
  return resultat;
}

/** "cdi" ou "Cdi" → "CDI". */
export function normaliserTypeContrat(valeur: string): TypeContrat | null {
  const v = valeur.trim().toLowerCase();
  return TYPES_CONTRAT.find((t) => t.toLowerCase() === v) ?? null;
}

/** "rh admin" ou "Rh_Admin" → "RH_ADMIN". */
export function normaliserProfil(valeur: string): ProfilAcces | null {
  const v = valeur
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
  return PROFILS_ACCES.find((p) => p === v) ?? null;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ---------- Analyse complète du fichier ---------- */

export function analyserCsv(
  texte: string,
  base: EtatBase = { ids: new Set(), idParEmail: new Map() },
): ResultatImport {
  const propre = texte.replace(/^\uFEFF/, "");
  const resultat = Papa.parse<Record<string, string>>(propre, {
    header: true,
    delimiter: detecterSeparateur(propre),
    skipEmptyLines: "greedy",
    transformHeader: normaliserEntete,
  });

  const entetes = resultat.meta.fields ?? [];
  const colonnesManquantes = COLONNES_CSV.filter((c) => !entetes.includes(c));
  const lignes = resultat.data;

  if (colonnesManquantes.length > 0) {
    return {
      collaborateurs: [],
      erreurs: [],
      avertissements: [],
      colonnesManquantes,
      totalLignes: lignes.length,
    };
  }

  const erreurs: Probleme[] = [];
  const avertissements: Probleme[] = [];
  const valides: { collaborateur: Collaborateur; ligne: number }[] = [];
  const idsDuFichier = new Set<string>();
  const idsEcartes = new Set<string>();
  const emailsDuFichier = new Set<string>();

  // Identifiants présents dans le fichier (pour savoir si un e-mail de la base va changer de propriétaire).
  const tousLesIds = new Set(
    lignes.map((l) => (l["id_collaborateur"] ?? "").trim()).filter(Boolean),
  );

  lignes.forEach((brute, index) => {
    const ligne = index + 2;
    const val = (c: string) => (brute[c] ?? "").trim();
    const erreursLigne: Probleme[] = [];
    const erreur = (colonne: string, message: string) =>
      erreursLigne.push({ ligne, colonne, message });

    const id = val("id_collaborateur");
    if (!id) erreur("id_collaborateur", "Identifiant manquant");
    else if (idsDuFichier.has(id))
      erreur("id_collaborateur", `Identifiant « ${id} » en double dans le fichier`);
    if (id) idsDuFichier.add(id);

    const nom = val("nom");
    const prenom = val("prenom");
    if (!nom) erreur("nom", "Nom manquant");
    if (!prenom) erreur("prenom", "Prénom manquant");

    const email = val("email").toLowerCase();
    if (!EMAIL_REGEX.test(email)) erreur("email", `Adresse e-mail invalide « ${val("email")} »`);
    // Un e-mail en double n'empêche pas l'import : la fiche sera signalée « À corriger ».
    else if (emailsDuFichier.has(email)) {
      avertissements.push({
        ligne,
        colonne: "email",
        message: `E-mail « ${email} » en double dans le fichier (fiche importée, à corriger)`,
      });
    } else {
      const proprietaire = base.idParEmail.get(email);
      if (proprietaire && proprietaire !== id && !tousLesIds.has(proprietaire)) {
        avertissements.push({
          ligne,
          colonne: "email",
          message: `E-mail « ${email} » déjà utilisé par ${proprietaire} dans la base (fiche importée, à corriger)`,
        });
      }
    }
    if (EMAIL_REGEX.test(email)) emailsDuFichier.add(email);

    const dateNaissance = parseDate(val("date_naissance"));
    if (!dateNaissance) erreur("date_naissance", `Date invalide « ${val("date_naissance")} »`);
    const dateEmbauche = parseDate(val("date_embauche"));
    if (!dateEmbauche) erreur("date_embauche", `Date invalide « ${val("date_embauche")} »`);
    // id_collaborateur est immuable : une personne déjà en base ne peut pas revenir sous un autre identifiant.
    if (id && dateNaissance && !base.ids.has(id)) {
      const existant = base.identites?.get(cleIdentite(nom, prenom, dateNaissance));
      if (existant && existant !== id) {
        erreur(
          "id_collaborateur",
          `Changement d'identifiant refusé : ${prenom} ${nom} existe déjà sous l'identifiant « ${existant} » (l'identifiant ne peut pas être modifié)`,
        );
      }
    }
    if (dateNaissance && dateEmbauche && dateEmbauche <= dateNaissance) {
      erreur("date_embauche", "La date d'embauche est avant la date de naissance");
    }

    let dateFinContrat: string | null = null;
    if (val("date_fin_contrat")) {
      dateFinContrat = parseDate(val("date_fin_contrat"));
      if (!dateFinContrat)
        erreur("date_fin_contrat", `Date invalide « ${val("date_fin_contrat")} »`);
      else if (dateEmbauche && dateFinContrat < dateEmbauche) {
        erreur("date_fin_contrat", "La date de fin de contrat est avant la date d'embauche");
      }
    }

    const typeContrat = normaliserTypeContrat(val("type_contrat"));
    if (!typeContrat) {
      erreur(
        "type_contrat",
        `Contrat « ${val("type_contrat")} » inconnu (attendu : ${TYPES_CONTRAT.join(", ")})`,
      );
    }

    const codeService = val("code_service").toUpperCase();
    if (!codeService) erreur("code_service", "Code service manquant");
    else if (codeService.length > 20)
      erreur("code_service", "Code service trop long (20 caractères maximum)");

    const intitulePoste = val("intitule_poste");
    if (!intitulePoste) erreur("intitule_poste", "Intitulé de poste manquant");

    const salaire = parseNombre(val("salaire_brut_mensuel"));
    if (salaire === null || salaire < 0)
      erreur("salaire_brut_mensuel", `Salaire invalide « ${val("salaire_brut_mensuel")} »`);

    const taux = parseTauxTemps(val("taux_temps_travail"));
    if (taux === null)
      erreur(
        "taux_temps_travail",
        `Taux invalide « ${val("taux_temps_travail")} » (entre 1 et 100 %)`,
      );

    const soldeCp = val("solde_cp") === "" ? 0 : parseNombre(val("solde_cp"));
    if (soldeCp === null) erreur("solde_cp", `Solde CP invalide « ${val("solde_cp")} »`);
    const soldeRtt = val("solde_rtt") === "" ? 0 : parseNombre(val("solde_rtt"));
    if (soldeRtt === null) erreur("solde_rtt", `Solde RTT invalide « ${val("solde_rtt")} »`);

    const idManager = val("id_manager") || null;
    if (idManager && idManager === id)
      erreur("id_manager", "Le collaborateur est indiqué comme son propre manager");

    const profil = normaliserProfil(val("profil_acces"));
    if (!profil) {
      erreur(
        "profil_acces",
        `Profil « ${val("profil_acces")} » inconnu (attendu : ${PROFILS_ACCES.join(", ")})`,
      );
    }

    if (erreursLigne.length > 0) {
      erreurs.push(...erreursLigne);
      if (id) idsEcartes.add(id);
      return;
    }

    if (CONTRATS_A_DUREE_LIMITEE.includes(typeContrat!) && !dateFinContrat) {
      avertissements.push({
        ligne,
        colonne: "date_fin_contrat",
        message: `${typeContrat} sans date de fin de contrat (fiche importée, à corriger)`,
      });
    }

    valides.push({
      ligne,
      collaborateur: {
        id,
        nom,
        prenom,
        email,
        dateNaissance: dateNaissance!,
        dateEmbauche: dateEmbauche!,
        typeContrat: typeContrat!,
        codeService,
        intitulePoste,
        niveauClassification: val("niveau_classification"),
        salaireBrutMensuel: salaire!,
        tauxTempsTravail: taux!,
        soldeCp: soldeCp!,
        soldeRtt: soldeRtt!,
        idManager,
        profilAcces: profil!,
        niveauFormation: val("niveau_formation"),
        competencesCles: parseCompetences(val("competences_cles")),
        dateFinContrat,
      },
    });
  });

  // Chaque manager doit exister : dans le fichier (même plus loin) ou déjà dans la base.
  // Si un manager est écarté, ses collaborateurs le sont aussi : on répète jusqu'à stabilité.
  let restants = valides;
  for (;;) {
    const idsConnus = new Set([...restants.map((v) => v.collaborateur.id), ...base.ids]);
    const orphelins = restants.filter(
      (v) => v.collaborateur.idManager && !idsConnus.has(v.collaborateur.idManager),
    );
    if (orphelins.length === 0) break;
    for (const { ligne, collaborateur } of orphelins) {
      const m = collaborateur.idManager!;
      erreurs.push({
        ligne,
        colonne: "id_manager",
        message: idsEcartes.has(m)
          ? `Manager « ${m} » écarté car sa propre ligne contient une erreur`
          : `Manager « ${m} » introuvable dans le fichier et dans la base`,
      });
      idsEcartes.add(collaborateur.id);
    }
    restants = restants.filter((v) => !orphelins.includes(v));
  }

  erreurs.sort((a, b) => a.ligne - b.ligne);
  avertissements.sort((a, b) => a.ligne - b.ligne);
  return {
    collaborateurs: restants.map((v) => v.collaborateur),
    erreurs,
    avertissements,
    colonnesManquantes: [],
    totalLignes: lignes.length,
  };
}

/* ---------- Comparaison avec la base avant de confirmer ---------- */

const LIBELLES_CHAMPS: Record<string, string> = {
  nom: "nom",
  prenom: "prénom",
  email: "e-mail",
  dateNaissance: "date de naissance",
  dateEmbauche: "date d'embauche",
  typeContrat: "contrat",
  codeService: "service",
  intitulePoste: "poste",
  niveauClassification: "classification",
  salaireBrutMensuel: "salaire",
  tauxTempsTravail: "temps de travail",
  soldeCp: "solde CP",
  soldeRtt: "solde RTT",
  idManager: "manager",
  profilAcces: "profil",
  niveauFormation: "formation",
  competencesCles: "compétences",
  dateFinContrat: "fin de contrat",
};

export interface Comparaison {
  aCreer: Collaborateur[];
  aMettreAJour: { collaborateur: Collaborateur; champs: string[] }[];
  identiques: number;
}

/** Classe chaque ligne valide : nouvelle fiche, fiche existante modifiée, ou fiche identique. */
export function comparerAvecBase(fichier: Collaborateur[], base: Collaborateur[]): Comparaison {
  const index = new Map(base.map((c) => [c.id, c]));
  const resultat: Comparaison = { aCreer: [], aMettreAJour: [], identiques: 0 };
  for (const c of fichier) {
    const ancien = index.get(c.id);
    if (!ancien) {
      resultat.aCreer.push(c);
      continue;
    }
    const champs = (Object.keys(LIBELLES_CHAMPS) as (keyof Collaborateur)[])
      .filter((cle) => JSON.stringify(ancien[cle]) !== JSON.stringify(c[cle]))
      .map((cle) => LIBELLES_CHAMPS[cle]!);
    if (champs.length > 0) resultat.aMettreAJour.push({ collaborateur: c, champs });
    else resultat.identiques++;
  }
  return resultat;
}

/** Lit le fichier choisi : UTF-8 si possible, sinon l'encodage d'Excel sous Windows (Windows-1252). */
export async function lireFichierTexte(fichier: File): Promise<string> {
  const buffer = await fichier.arrayBuffer();
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder("windows-1252").decode(buffer);
  }
}

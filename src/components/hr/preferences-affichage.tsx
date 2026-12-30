import { simulationCsv, profilCsv } from "@/lib/acces/effectif-simulation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Moon, Sun, Eye, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ESPACES_METIER, LIBELLES_ESPACES, type Droits } from "@/lib/acces/droits";
import { droitsExplores } from "@/lib/acces/exploration";
import {
  appliquerActionSimulation,
  type EtatSimulation,
  type ActionSimulation,
} from "@/lib/acces/simulation-admin";
import { LIBELLES_PROFILS, PROFILS_ACCES, type Collaborateur } from "@/lib/collaborateurs/types";
import { useNavigate } from "@tanstack/react-router";
import {
  CLE_STOCKAGE_ACCES,
  cheminAutorise,
  configParDefaut,
  configValide,
  droitsPersonne,
  lireAccesEnregistres,
  modifierUtilisateurSimule,
  type ConfigAcces,
  type SaisieAccesUtilisateur,
} from "@/lib/acces/ecrans-simulation";

const Contexte = createContext<{
  sombre: boolean;
  changerTheme: (valeur: boolean) => void;
  exploration: Droits | null;
  explorer: (droits: Droits | null) => void;
  collaborateursSimules: Collaborateur[];
  importerSimulation: (fichier: Collaborateur[]) => void;
  simulation: EtatSimulation;
  agirSimulation: (action: ActionSimulation) => void;
  /** Accès simulés aux écrans (maquette V46) : jamais de droit réel, sauvegarde dans ce navigateur. */
  accesEcrans: ConfigAcces;
  enregistrerAccesEcrans: (config: ConfigAcces) => void;
  recetteAcces: boolean[];
  cocherRecetteAcces: (index: number, valeur: boolean) => void;
  comptesDesactives: string[];
  modifierAccesUtilisateur: (id: string, saisie: SaisieAccesUtilisateur) => void;
  compteExploreDesactive: boolean;
  /** En simulation : dit si une adresse est ouverte au profil exploré ; null hors simulation. */
  ecranOuvert: ((chemin: string) => boolean) | null;
} | null>(null);

export function PreferencesAffichage({ children }: { children: ReactNode }) {
  const [sombre, definirSombre] = useState(false);
  const [exploration, definirExploration] = useState<Droits | null>(null);
  const [simulation, definirSimulation] = useState(simulationCsv);
  const [accesEcrans, definirAcces] = useState<ConfigAcces>(configParDefaut);
  const [recetteAcces, definirRecette] = useState<boolean[]>([]);
  const [comptesDesactives, definirDesactives] = useState<string[]>([]);
  useEffect(() => {
    try {
      const lu = lireAccesEnregistres(localStorage.getItem(CLE_STOCKAGE_ACCES));
      definirAcces(lu.config);
      definirRecette(lu.recette);
    } catch {
      /* Stockage indisponible : configuration par défaut. */
    }
  }, []);
  const sauverAcces = (config: ConfigAcces, checks: boolean[]) => {
    try {
      localStorage.setItem(CLE_STOCKAGE_ACCES, JSON.stringify({ config, checks }));
    } catch {
      /* Les réglages restent actifs pour cette session. */
    }
  };
  const rhSimule = () => {
    if (exploration?.profil !== "RH_ADMIN") throw new Error("Action réservée à l’administrateur RH simulé.");
  };
  const enregistrerAccesEcrans = (config: ConfigAcces) => {
    rhSimule();
    if (!configValide(config)) throw new Error("Configuration refusée : une limite de rôle doit être conservée.");
    const propre = lireAccesEnregistres(JSON.stringify({ config })).config;
    definirAcces(propre);
    sauverAcces(propre, recetteAcces);
  };
  const cocherRecetteAcces = (index: number, valeur: boolean) => {
    rhSimule();
    const suite = [...recetteAcces];
    suite[index] = valeur;
    const propre = Array.from(suite, Boolean);
    definirRecette(propre);
    sauverAcces(accesEcrans, propre);
  };
  const modifierAccesUtilisateur = (id: string, saisie: SaisieAccesUtilisateur) => {
    rhSimule();
    const resultat = modifierUtilisateurSimule(simulation.collaborateurs, comptesDesactives, id, saisie);
    definirSimulation({
      ...simulation,
      collaborateurs: resultat.personnes,
      historique: [...simulation.historique, { id: crypto.randomUUID(), cible: id, action: "Accès modifiés", date: new Date().toISOString(), auteur: "Simulation RH" }],
    });
    definirDesactives(resultat.desactives);
  };
  const compteExploreDesactive = !!exploration?.idCollaborateur && comptesDesactives.includes(exploration.idCollaborateur);
  const ecranOuvert = exploration
    ? (chemin: string) => cheminAutorise(accesEcrans, chemin, exploration.profil, compteExploreDesactive)
    : null;
  const explorer = (droits: Droits | null, base?: EtatSimulation) => {
    if (!droits) {
      definirDesactives([]);
      const initial = base ?? simulationCsv();
      definirSimulation(initial);
    }
    definirExploration(droits ? profilCsv(simulation.collaborateurs,droits) : null);
  };
  const agirSimulation = (action: ActionSimulation) => {
    if (!exploration) throw new Error("Simulation inactive.");
    definirSimulation(appliquerActionSimulation(simulation, action, exploration));
  };
  const importerSimulation = (fichier: Collaborateur[]) => {
    rhSimule();
    if (!fichier.length) throw new Error("Fichier vide.");
    explorer(null, simulationCsv(fichier));
    definirExploration(profilCsv(fichier,droitsExplores("RH_ADMIN")));
  };
  useEffect(() => {
    try {
      const valeur = localStorage.getItem("rheunis-apparence");
      const actif = valeur
        ? valeur === "sombre"
        : document.documentElement.classList.contains("dark");
      definirSombre(actif);
      document.documentElement.classList.toggle("dark", actif);
    } catch {
      definirSombre(document.documentElement.classList.contains("dark"));
    }
  }, []);
  const changerTheme = (valeur: boolean) => {
    definirSombre(valeur);
    document.documentElement.classList.toggle("dark", valeur);
    try {
      localStorage.setItem("rheunis-apparence", valeur ? "sombre" : "clair");
    } catch {
      /* Choix conservé pour la session. */
    }
  };
  return (
    <Contexte.Provider
      value={{
        sombre,
        changerTheme,
        exploration,
        explorer,
        collaborateursSimules: simulation.collaborateurs,
        importerSimulation,
        simulation,
        agirSimulation,
        accesEcrans,
        enregistrerAccesEcrans,
        recetteAcces,
        cocherRecetteAcces,
        comptesDesactives,
        modifierAccesUtilisateur,
        compteExploreDesactive,
        ecranOuvert,
      }}
    >
      {children}
    </Contexte.Provider>
  );
}

export function usePreferencesAffichage() {
  const contexte = useContext(Contexte);
  if (!contexte) throw new Error("Les préférences nécessitent le cadre commun.");
  return contexte;
}

export function CommandesAffichage() {
  const { sombre, changerTheme, exploration, explorer, simulation, comptesDesactives } =
    usePreferencesAffichage();
  const navigate = useNavigate();
  const personnes = exploration
    ? simulation.collaborateurs.filter((p) => !p.archiveLe && p.profilAcces === exploration.profil)
    : [];
  return (
    <div className="mb-7 space-y-3">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button
          variant="outline"
          onClick={() => explorer(exploration ? null : droitsExplores("RH_ADMIN"))}
        >
          <Eye />
          {exploration ? "Quitter la simulation" : "Explorer les profils"}
        </Button>
        <div className="flex rounded-md border bg-card p-1" role="group" aria-label="Apparence">
          <Button
            size="sm"
            variant={sombre ? "ghost" : "default"}
            aria-pressed={!sombre}
            onClick={() => changerTheme(false)}
          >
            <Sun />
            Clair
          </Button>
          <Button
            size="sm"
            variant={sombre ? "default" : "ghost"}
            aria-pressed={sombre}
            onClick={() => changerTheme(true)}
          >
            <Moon />
            Sombre
          </Button>
        </div>
      </div>
      {exploration && (
        <section className="border-y py-4" aria-label="Exploration des profils">
          <div className="flex flex-wrap items-center gap-2">
            <p className="mr-auto text-sm font-semibold">
              Simulation · Données fictives uniquement
            </p>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Quitter la simulation"
              onClick={() => explorer(null)}
            >
              <X />
            </Button>
          </div>
          <div
            className="mt-3 flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Profil exploré"
          >
            {PROFILS_ACCES.map((profil) => (
              <Button
                key={profil}
                size="sm"
                variant={exploration.profil === profil ? "default" : "outline"}
                aria-pressed={exploration.profil === profil}
                onClick={() => explorer(droitsExplores(profil))}
              >
                {LIBELLES_PROFILS[profil]}
              </Button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <label className="grid gap-1 text-xs text-muted-foreground">
              Personne fictive explorée
              <select
                aria-label="Personne fictive explorée"
                className="h-9 max-w-full rounded-md border bg-card px-2 text-sm text-foreground"
                value={exploration.idCollaborateur ?? ""}
                onChange={(e) => {
                  const p = personnes.find((x) => x.id === e.target.value);
                  if (p) explorer(droitsPersonne(p));
                }}
              >
                {!personnes.some((p) => p.id === exploration.idCollaborateur) && (
                  <option value={exploration.idCollaborateur ?? ""}>Profil générique</option>
                )}
                {personnes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.prenom} {p.nom} · {p.id}
                    {comptesDesactives.includes(p.id) ? " · Désactivé" : ""}
                  </option>
                ))}
              </select>
            </label>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                explorer(droitsExplores("RH_ADMIN"));
                void navigate({ to: "/comptes" });
              }}
            >
              ← Retour à la configuration des accès
            </Button>
          </div>
          <fieldset className="mt-4 flex flex-wrap gap-x-5 gap-y-3">
            <legend className="mb-2 text-xs text-muted-foreground">Espaces métier simulés</legend>
            {ESPACES_METIER.map((espace) => (
              <label key={espace} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={exploration.espaces.includes(espace)}
                  onCheckedChange={(actif) =>
                    explorer({
                      ...exploration,
                      espaces:
                        actif === true
                          ? [...exploration.espaces, espace]
                          : exploration.espaces.filter((e) => e !== espace),
                    })
                  }
                />
                {LIBELLES_ESPACES[espace]}
              </label>
            ))}
          </fieldset>
        </section>
      )}
    </div>
  );
}

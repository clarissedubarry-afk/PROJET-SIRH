import { Link, useLocation } from "@tanstack/react-router";
import {
  LayoutDashboard, Settings, Banknote,
  FileUp,
  KeyRound,
  LogOut,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { APP_NAME, ENTREPRISE } from "@/lib/config";
import {
  peutGererLesComptes,
  peutImporter,
  type Droits, resumeDroits,
} from "@/lib/acces/droits";
import { useDeconnexion, useDroits, useUtilisateur } from "@/lib/acces/session";
import { useCollaborateurs } from "@/lib/collaborateurs/store";
import { LIBELLES_PROFILS } from "@/lib/collaborateurs/types";
import { Button } from "@/components/ui/button";
import {
  CommandesAffichage,
  PreferencesAffichage,
  usePreferencesAffichage,
} from "./preferences-affichage";
import { PagesExploration } from "./exploration-pages";
import { fichesSimulees } from "@/lib/acces/ecrans-simulation";

// Espaces métier prévus pour les prochaines étapes.
const MODULES_A_VENIR: { label: string; icon: typeof Banknote }[] = [];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <PreferencesAffichage>
      <CadreApplication>{children}</CadreApplication>
    </PreferencesAffichage>
  );
}

function CadreApplication({ children }: { children: ReactNode }) {
  const { collaborateurs, charge } = useCollaborateurs();
  const { droits: droitsReels } = useDroits();
  const { exploration, collaborateursSimules, accesEcrans, compteExploreDesactive, ecranOuvert, explorer } =
    usePreferencesAffichage();
  const droits = exploration ?? droitsReels;
  const nombre = exploration
    ? fichesSimulees(collaborateursSimules, exploration, accesEcrans, compteExploreDesactive).filter((p) => !p.archiveLe).length
    : collaborateurs.length;
  const utilisateur = useUtilisateur();
  const deconnecter = useDeconnexion();
  const chemin = useLocation().pathname;
  const recrutement = chemin.startsWith("/recrutement");

  const liens = liensVisibles(droits, ecranOuvert);
  return (
    <div
      data-acces-v2={["/comptes", "/parametres", "/vue-ensemble"].includes(chemin.replace(/\/$/, "")) ? "" : undefined}
      className={`min-h-screen md:grid md:grid-cols-[16rem_1fr] print:block ${recrutement ? "espace-recrutement" : chemin.startsWith("/gta") ? "espace-gta module-gta bg-background" : ""}`}
    >
      <aside className="sticky top-0 hidden h-screen overflow-y-auto flex-col print:hidden! bg-sidebar text-sidebar-foreground md:flex">
        <div className="px-6 pt-7 pb-8">
          <Link to="/vue-ensemble" className="block">
            <span className="font-display text-2xl font-semibold text-sidebar-accent-foreground">
              {APP_NAME}
              <span className="text-sidebar-primary">.</span>
            </span>
            <span className="mt-0.5 block text-xs text-sidebar-foreground/60">{ENTREPRISE}</span>
          </Link>
        </div>

        <nav className="flex flex-col gap-1 px-3">
          {liens.map(({ to, label, icon: Icon, metier }, i) => (
            <div key={to} className="contents">
              {metier && !liens[i - 1]?.metier && (
                <p className="mt-6 mb-1 px-3 text-[0.68rem] font-semibold tracking-[0.14em] text-sidebar-foreground/45 uppercase">
                  Espaces métier
                </p>
              )}
              <Link
                key={to}
                to={to}
                className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-accent-foreground"
              >
                <Icon className="size-4 text-sidebar-foreground/50 group-data-[status=active]:text-sidebar-primary" />
                <span className="flex-1">{label}</span>
                {to === "/collaborateurs" && (charge || exploration) && nombre > 0 && (
                  <span className="rounded-full bg-sidebar-accent px-2 py-0.5 text-[0.7rem] font-semibold text-sidebar-accent-foreground group-data-[status=active]:bg-sidebar-primary group-data-[status=active]:text-sidebar-primary-foreground">
                    {nombre}
                  </span>
                )}
              </Link>
            </div>
          ))}
        </nav>

        {MODULES_A_VENIR.length > 0 && (
        <div className="mt-8 px-6">
          <p className="text-[0.68rem] font-semibold tracking-[0.14em] text-sidebar-foreground/45 uppercase">
            Espaces à venir
          </p>
        </div>
        )}
        <ul className="mt-2 flex flex-col gap-1 px-3">
          {MODULES_A_VENIR.map(({ label, icon: Icon }) => (
            <li
              key={label}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/40"
              title="Prévu dans une prochaine étape"
            >
              <Icon className="size-4" />
              <span className="flex-1">{label}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto m-3 rounded-xl border border-sidebar-border p-3 text-xs text-sidebar-foreground/70">
          <p
            className="truncate font-medium text-sidebar-accent-foreground"
            title={utilisateur?.email ?? ""}
          >
            {utilisateur?.email ?? "…"}
          </p>
          <p className="mt-0.5">{resumeDroits(droitsReels, LIBELLES_PROFILS)}</p>
          <Button
            variant="ghost"
            type="button"
            onClick={() => void deconnecter()}
            className="mt-3 flex items-center gap-2 text-sidebar-foreground/70 hover:text-sidebar-accent-foreground"
          >
            <LogOut className="size-3.5" /> Se déconnecter
          </Button>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="sticky top-0 z-20 flex items-center gap-4 overflow-x-auto print:hidden bg-sidebar px-4 py-3 text-sidebar-foreground md:hidden">
          <span className="font-display text-lg font-semibold text-sidebar-accent-foreground">
            {APP_NAME}
            <span className="text-sidebar-primary">.</span>
          </span>
          {liens.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="shrink-0 rounded-md px-2 py-1 text-sm text-sidebar-foreground/70 data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-accent-foreground"
            >
              {label}
            </Link>
          ))}
          <Button
            variant="ghost"
            size="icon"
            type="button"
            onClick={() => void deconnecter()}
            className="ml-auto shrink-0"
            aria-label="Se déconnecter"
          >
            <LogOut className="size-4" />
          </Button>
        </div>
        <main className="mx-auto min-w-0 max-w-7xl px-5 py-8 md:px-10 md:py-12 print:max-w-none print:p-0">
          <CommandesAffichage />
          {exploration && compteExploreDesactive ? (
            <section className="space-y-4" aria-label="Compte désactivé">
              <h1 className="font-display text-3xl font-semibold">Compte désactivé</h1>
              <p className="text-muted-foreground">
                Ce compte fictif est désactivé dans la simulation : aucun écran n’est accessible.
              </p>
              <Button variant="outline" onClick={() => explorer(null)}>Quitter la simulation</Button>
            </section>
          ) : exploration && !["/vue-ensemble","/parametres"].includes(chemin.replace(/\/$/, "")) ? <PagesExploration chemin={chemin} /> : children}
        </main>
      </div>
    </div>
  );
}

/** `simule` (exploration uniquement) : la configuration simulée des accès décide des écrans ouverts. */
export function liensVisibles(droits:Droits, simule?: ((chemin: string) => boolean) | null){
  // En simulation, GTA et dossiers administratifs suivent la grille ; ailleurs elle ne peut que masquer.
  const selon = (chemin: string, regle: boolean, grilleSeule = false) =>
    simule ? simule(chemin) && (grilleSeule || regle) : regle;
  const nav = [
    {to:"/vue-ensemble",label:"Vue d’ensemble",icon:LayoutDashboard,visible:selon("/vue-ensemble",true),metier:false},
    {to:"/parametres",label:"Paramètres",icon:Settings,visible:selon("/parametres",peutGererLesComptes(droits)),metier:false},
    { to: "/collaborateurs", label: "Collaborateurs", icon: Users, visible: selon("/collaborateurs", true), metier: false },
    {
      to: "/import",
      label: "Import CSV",
      icon: FileUp,
      visible: selon("/import", peutImporter(droits)),
      metier: false,
    },
    {
      to: "/comptes",
      label: "Comptes & droits",
      icon: KeyRound,
      visible: selon("/comptes", peutGererLesComptes(droits)),
      metier: false,
    },
  ] as const;
  const liens = nav.filter((n) => n.visible);

return liens;
}
